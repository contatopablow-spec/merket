from __future__ import annotations

import csv
import math
import shutil
import urllib.parse
import webbrowser
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Any, Iterator
from uuid import uuid4

from .database import BASE_DIR, Database


DATE_FORMAT = "%Y-%m-%d"
LATE_FEE_RATE = 0.02
DAILY_DEFAULT_MORA_RATE = 0.0033
INTEREST_TYPES = ("diario", "semanal", "mensal", "fixo")
PAYMENT_TYPES = ("parcela", "pagamento_unico")
PAYMENT_METHODS = ("PIX", "Dinheiro", "Transferencia")
LOAN_STATUSES = ("Ativo", "Pago", "Atrasado", "Renegociado")
UPLOADS_DIR = BASE_DIR / "app" / "uploads"
EXPORTS_DIR = BASE_DIR / "exports"


@dataclass(slots=True)
class LoanSnapshot:
    id: int
    customer_id: int
    customer_name: str
    customer_phone: str
    principal_amount: float
    interest_rate: float
    interest_type: str
    loan_date: str
    due_date: str
    total_amount_due: float
    payment_type: str
    stored_status: str
    total_paid: float
    base_balance: float
    days_overdue: int
    late_fee: float
    mora_interest: float
    current_balance: float
    computed_status: str

    def as_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "customer_id": self.customer_id,
            "customer_name": self.customer_name,
            "customer_phone": self.customer_phone,
            "principal_amount": self.principal_amount,
            "interest_rate": self.interest_rate,
            "interest_type": self.interest_type,
            "loan_date": self.loan_date,
            "due_date": self.due_date,
            "total_amount_due": self.total_amount_due,
            "payment_type": self.payment_type,
            "stored_status": self.stored_status,
            "total_paid": self.total_paid,
            "base_balance": self.base_balance,
            "days_overdue": self.days_overdue,
            "late_fee": self.late_fee,
            "mora_interest": self.mora_interest,
            "charges_total": self.late_fee + self.mora_interest,
            "current_balance": self.current_balance,
            "status": self.computed_status,
        }


class CobrancaService:
    def __init__(self, database: Database | None = None) -> None:
        self.database = database or Database()
        self.database.initialize()
        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        EXPORTS_DIR.mkdir(parents=True, exist_ok=True)

    @contextmanager
    def _connection(self) -> Iterator[Any]:
        connection = self.database.connect()
        try:
            yield connection
            connection.commit()
        finally:
            connection.close()

    @staticmethod
    def today() -> str:
        return date.today().strftime(DATE_FORMAT)

    @staticmethod
    def parse_date(raw_value: str | date) -> date:
        if isinstance(raw_value, date):
            return raw_value
        return datetime.strptime(raw_value, DATE_FORMAT).date()

    @staticmethod
    def sanitize_phone(phone: str) -> str:
        digits = "".join(character for character in phone if character.isdigit())
        if len(digits) in (10, 11) and not digits.startswith("55"):
            return f"55{digits}"
        return digits

    @staticmethod
    def round_money(value: float) -> float:
        return round(value + 1e-9, 2)

    def calculate_total_amount(
        self,
        principal_amount: float,
        interest_rate: float,
        interest_type: str,
        loan_date: str | date,
        due_date: str | date,
    ) -> float:
        if interest_type not in INTEREST_TYPES:
            raise ValueError("Tipo de juros invalido.")

        loan_dt = self.parse_date(loan_date)
        due_dt = self.parse_date(due_date)
        if due_dt < loan_dt:
            raise ValueError("A data de vencimento nao pode ser anterior a data do emprestimo.")

        days = max((due_dt - loan_dt).days, 1)
        periods = 1
        if interest_type == "diario":
            periods = days
        elif interest_type == "semanal":
            periods = max(math.ceil(days / 7), 1)
        elif interest_type == "mensal":
            months = (due_dt.year - loan_dt.year) * 12 + (due_dt.month - loan_dt.month)
            periods = max(months, 1)
            if due_dt.day > loan_dt.day:
                periods += 1

        interest_value = principal_amount * (interest_rate / 100.0) * periods
        return self.round_money(principal_amount + interest_value)

    def add_customer(
        self,
        *,
        full_name: str,
        phone: str,
        document: str = "",
        address: str = "",
        attachment_source: str = "",
        notes: str = "",
        alternate_contact: str = "",
        score: int = 3,
        suggested_credit_limit: float = 0.0,
    ) -> int:
        if not full_name.strip():
            raise ValueError("Informe o nome completo do cliente.")
        if not phone.strip():
            raise ValueError("Informe o telefone ou WhatsApp do cliente.")

        attachment_path = self._copy_attachment(attachment_source)
        created_at = datetime.now().isoformat(timespec="seconds")

        with self._connection() as connection:
            cursor = connection.execute(
                """
                INSERT INTO customers (
                    full_name,
                    phone,
                    document,
                    address,
                    attachment_path,
                    notes,
                    alternate_contact,
                    score,
                    suggested_credit_limit,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    full_name.strip(),
                    phone.strip(),
                    document.strip(),
                    address.strip(),
                    attachment_path,
                    notes.strip(),
                    alternate_contact.strip(),
                    int(score),
                    float(suggested_credit_limit),
                    created_at,
                ),
            )
            return int(cursor.lastrowid)

    def _copy_attachment(self, attachment_source: str) -> str:
        if not attachment_source:
            return ""

        source_path = Path(attachment_source)
        if not source_path.exists():
            raise ValueError("Arquivo de anexo nao encontrado.")

        destination = UPLOADS_DIR / f"{uuid4().hex}{source_path.suffix.lower()}"
        shutil.copy2(source_path, destination)
        return str(destination)

    def list_customers(self) -> list[dict[str, Any]]:
        with self._connection() as connection:
            rows = connection.execute(
                """
                SELECT
                    c.*,
                    COUNT(DISTINCT l.id) AS total_loans
                FROM customers c
                LEFT JOIN loans l ON l.customer_id = c.id
                GROUP BY c.id
                ORDER BY c.full_name COLLATE NOCASE
                """
            ).fetchall()

        customers: list[dict[str, Any]] = []
        for row in rows:
            customer = dict(row)
            loan_history = self.list_loans(customer_id=int(row["id"]))
            customer["delay_count"] = sum(1 for loan in loan_history if loan["status"] == "Atrasado")
            customer["active_loans"] = sum(1 for loan in loan_history if loan["status"] != "Pago")
            customer["total_loans"] = int(row["total_loans"] or 0)
            customer["open_balance"] = self.round_money(
                sum(loan["current_balance"] for loan in loan_history if loan["status"] != "Pago")
            )
            customers.append(customer)
        return customers

    def get_customer(self, customer_id: int) -> dict[str, Any]:
        with self._connection() as connection:
            row = connection.execute(
                "SELECT * FROM customers WHERE id = ?",
                (customer_id,),
            ).fetchone()
        if row is None:
            raise ValueError("Cliente nao encontrado.")

        customer = dict(row)
        loan_history = self.list_loans(customer_id=customer_id)
        total_emprestado = self.round_money(sum(loan["principal_amount"] for loan in loan_history))
        total_pago = self.round_money(sum(loan["total_paid"] for loan in loan_history))
        saldo_em_aberto = self.round_money(
            sum(loan["current_balance"] for loan in loan_history if loan["status"] != "Pago")
        )
        emprestimos_ativos = sum(1 for loan in loan_history if loan["status"] != "Pago")
        emprestimos_pagos = sum(1 for loan in loan_history if loan["status"] == "Pago")
        atrasos = sum(1 for loan in loan_history if loan["status"] == "Atrasado")

        customer["delay_count"] = atrasos
        customer["loan_history"] = loan_history
        customer["summary"] = {
            "total_emprestado": total_emprestado,
            "total_pago": total_pago,
            "saldo_em_aberto": saldo_em_aberto,
            "emprestimos_ativos": emprestimos_ativos,
            "emprestimos_realizados": len(loan_history),
            "emprestimos_pagos": emprestimos_pagos,
            "atrasos": atrasos,
        }
        return customer

    def count_customer_delays(self, customer_id: int) -> int:
        return sum(
            1
            for loan in self.list_loans(customer_id=customer_id)
            if loan["status"] == "Atrasado"
        )

    def create_loan(
        self,
        *,
        customer_id: int,
        principal_amount: float,
        interest_rate: float,
        interest_type: str,
        loan_date: str,
        due_date: str,
        payment_type: str,
    ) -> int:
        if payment_type not in PAYMENT_TYPES:
            raise ValueError("Tipo de pagamento invalido.")
        total_amount_due = self.calculate_total_amount(
            float(principal_amount),
            float(interest_rate),
            interest_type,
            loan_date,
            due_date,
        )
        created_at = datetime.now().isoformat(timespec="seconds")

        with self._connection() as connection:
            customer = connection.execute(
                "SELECT id FROM customers WHERE id = ?",
                (customer_id,),
            ).fetchone()
            if customer is None:
                raise ValueError("Cliente nao encontrado para o emprestimo.")

            cursor = connection.execute(
                """
                INSERT INTO loans (
                    customer_id,
                    principal_amount,
                    interest_rate,
                    interest_type,
                    loan_date,
                    due_date,
                    total_amount_due,
                    payment_type,
                    status,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Ativo', ?)
                """,
                (
                    int(customer_id),
                    float(principal_amount),
                    float(interest_rate),
                    interest_type,
                    loan_date,
                    due_date,
                    total_amount_due,
                    payment_type,
                    created_at,
                ),
            )
            return int(cursor.lastrowid)

    def list_loans(
        self,
        *,
        customer_id: int | None = None,
        include_paid: bool = True,
        reference_date: str | None = None,
    ) -> list[dict[str, Any]]:
        params: list[Any] = []
        conditions: list[str] = []
        if customer_id is not None:
            conditions.append("l.customer_id = ?")
            params.append(customer_id)
        where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""

        with self._connection() as connection:
            rows = connection.execute(
                f"""
                SELECT
                    l.*,
                    c.full_name AS customer_name,
                    c.phone AS customer_phone
                FROM loans l
                JOIN customers c ON c.id = l.customer_id
                {where_clause}
                ORDER BY l.due_date, l.id
                """,
                params,
            ).fetchall()

        loans = [self._loan_snapshot(dict(row), reference_date).as_dict() for row in rows]
        if not include_paid:
            loans = [loan for loan in loans if loan["status"] != "Pago"]
        return loans

    def get_loan(self, loan_id: int, reference_date: str | None = None) -> dict[str, Any]:
        with self._connection() as connection:
            row = connection.execute(
                """
                SELECT
                    l.*,
                    c.full_name AS customer_name,
                    c.phone AS customer_phone
                FROM loans l
                JOIN customers c ON c.id = l.customer_id
                WHERE l.id = ?
                """,
                (loan_id,),
            ).fetchone()

        if row is None:
            raise ValueError("Emprestimo nao encontrado.")
        return self._loan_snapshot(dict(row), reference_date).as_dict()

    def _loan_snapshot(self, loan_row: dict[str, Any], reference_date: str | None = None) -> LoanSnapshot:
        reference_dt = self.parse_date(reference_date or self.today())
        loan_id = int(loan_row["id"])
        due_dt = self.parse_date(loan_row["due_date"])

        with self._connection() as connection:
            payments = connection.execute(
                """
                SELECT amount_paid
                FROM payments
                WHERE loan_id = ?
                ORDER BY payment_date, id
                """,
                (loan_id,),
            ).fetchall()

        total_paid = sum(float(row["amount_paid"]) for row in payments)
        base_balance = self.round_money(float(loan_row["total_amount_due"]) - total_paid)
        days_overdue = max((reference_dt - due_dt).days, 0) if base_balance > 0 else 0
        late_fee = 0.0
        mora_interest = 0.0
        if base_balance > 0 and reference_dt > due_dt:
            late_fee = self.round_money(base_balance * LATE_FEE_RATE)
            mora_interest = self.round_money(base_balance * DAILY_DEFAULT_MORA_RATE * days_overdue)
        current_balance = self.round_money(max(base_balance + late_fee + mora_interest, 0.0))

        stored_status = str(loan_row["status"])
        if current_balance <= 0:
            computed_status = "Pago"
        elif stored_status == "Renegociado":
            computed_status = "Renegociado"
        elif reference_dt > due_dt:
            computed_status = "Atrasado"
        else:
            computed_status = "Ativo"

        if computed_status != stored_status:
            with self._connection() as connection:
                connection.execute(
                    "UPDATE loans SET status = ? WHERE id = ?",
                    (computed_status, loan_id),
                )

        return LoanSnapshot(
            id=loan_id,
            customer_id=int(loan_row["customer_id"]),
            customer_name=str(loan_row["customer_name"]),
            customer_phone=str(loan_row["customer_phone"]),
            principal_amount=float(loan_row["principal_amount"]),
            interest_rate=float(loan_row["interest_rate"]),
            interest_type=str(loan_row["interest_type"]),
            loan_date=str(loan_row["loan_date"]),
            due_date=str(loan_row["due_date"]),
            total_amount_due=float(loan_row["total_amount_due"]),
            payment_type=str(loan_row["payment_type"]),
            stored_status=stored_status,
            total_paid=self.round_money(total_paid),
            base_balance=max(base_balance, 0.0),
            days_overdue=days_overdue,
            late_fee=late_fee,
            mora_interest=mora_interest,
            current_balance=current_balance,
            computed_status=computed_status,
        )

    def add_payment(
        self,
        *,
        loan_id: int,
        amount_paid: float,
        payment_date: str,
        payment_method: str,
    ) -> int:
        if payment_method not in PAYMENT_METHODS:
            raise ValueError("Forma de pagamento invalida.")
        if float(amount_paid) <= 0:
            raise ValueError("O valor pago deve ser maior que zero.")

        loan = self.get_loan(loan_id, reference_date=payment_date)
        if loan["status"] == "Pago":
            raise ValueError("Este emprestimo ja esta quitado.")
        if float(amount_paid) - loan["current_balance"] > 0.009:
            raise ValueError("O valor pago nao pode ser maior que o saldo atual.")

        remaining_balance = self.round_money(loan["current_balance"] - float(amount_paid))
        created_at = datetime.now().isoformat(timespec="seconds")

        with self._connection() as connection:
            cursor = connection.execute(
                """
                INSERT INTO payments (
                    loan_id,
                    amount_paid,
                    payment_date,
                    payment_method,
                    remaining_balance,
                    late_fee_applied,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    loan_id,
                    float(amount_paid),
                    payment_date,
                    payment_method,
                    remaining_balance,
                    loan["charges_total"],
                    created_at,
                ),
            )

            new_status = "Pago" if remaining_balance <= 0 else loan["status"]
            if new_status != "Pago" and loan["stored_status"] == "Renegociado":
                new_status = "Renegociado"
            elif new_status != "Pago" and self.parse_date(payment_date) > self.parse_date(loan["due_date"]):
                new_status = "Atrasado"
            elif new_status != "Pago":
                new_status = "Ativo"

            connection.execute(
                "UPDATE loans SET status = ? WHERE id = ?",
                (new_status, loan_id),
            )
            return int(cursor.lastrowid)

    def list_payments(self, loan_id: int | None = None) -> list[dict[str, Any]]:
        params: tuple[int, ...] | tuple[()] = ()
        where_clause = ""
        if loan_id is not None:
            where_clause = "WHERE p.loan_id = ?"
            params = (loan_id,)

        with self._connection() as connection:
            rows = connection.execute(
                f"""
                SELECT
                    p.*,
                    c.full_name AS customer_name
                FROM payments p
                JOIN loans l ON l.id = p.loan_id
                JOIN customers c ON c.id = l.customer_id
                {where_clause}
                ORDER BY p.payment_date DESC, p.id DESC
                """,
                params,
            ).fetchall()
        return [dict(row) for row in rows]

    def mark_loan_renegotiated(self, loan_id: int) -> None:
        loan = self.get_loan(loan_id)
        if loan["status"] == "Pago":
            raise ValueError("Nao faz sentido renegociar um emprestimo pago.")
        with self._connection() as connection:
            connection.execute(
                "UPDATE loans SET status = 'Renegociado' WHERE id = ?",
                (loan_id,),
            )

    def renew_loan(
        self,
        *,
        loan_id: int,
        new_due_date: str,
        new_interest_rate: float,
        new_interest_type: str,
        payment_type: str = "pagamento_unico",
        reference_date: str | None = None,
    ) -> int:
        reference = reference_date or self.today()
        loan = self.get_loan(loan_id, reference_date=reference)
        if loan["status"] == "Pago":
            raise ValueError("Nao e possivel renovar um emprestimo pago.")

        new_principal = self.round_money(loan["current_balance"])
        if new_principal <= 0:
            raise ValueError("Nao existe saldo para renovar.")

        new_loan_id = self.create_loan(
            customer_id=int(loan["customer_id"]),
            principal_amount=new_principal,
            interest_rate=float(new_interest_rate),
            interest_type=new_interest_type,
            loan_date=reference,
            due_date=new_due_date,
            payment_type=payment_type,
        )
        self.mark_loan_renegotiated(loan_id)
        return new_loan_id

    def get_dashboard(self, reference_date: str | None = None) -> dict[str, Any]:
        loans = self.list_loans(include_paid=True, reference_date=reference_date)
        customers = self.list_customers()
        alerts = self.get_alerts(reference_date=reference_date)
        total_emprestado = self.round_money(sum(loan["principal_amount"] for loan in loans))
        total_a_receber = self.round_money(
            sum(loan["current_balance"] for loan in loans if loan["status"] != "Pago")
        )
        total_recebido = self.round_money(sum(payment["amount_paid"] for payment in self.list_payments()))
        juros_acumulados = self.round_money(
            sum(
                (loan["total_amount_due"] - loan["principal_amount"])
                + loan["late_fee"]
                + loan["mora_interest"]
                for loan in loans
            )
        )
        clientes_ativos = len({loan["customer_id"] for loan in loans if loan["status"] != "Pago"})
        clientes_inadimplentes = len(
            {loan["customer_id"] for loan in loans if loan["status"] == "Atrasado"}
        )

        return {
            "total_emprestado": total_emprestado,
            "total_a_receber": total_a_receber,
            "total_recebido": total_recebido,
            "juros_acumulados": juros_acumulados,
            "lucro_estimado": juros_acumulados,
            "clientes_ativos": clientes_ativos,
            "clientes_inadimplentes": clientes_inadimplentes,
            "clientes_cadastrados": len(customers),
            "vence_hoje": len(alerts["due_today"]),
            "vence_amanha": len(alerts["due_tomorrow"]),
            "atrasados": len(alerts["overdue"]),
            "alertas": alerts,
        }

    def get_alerts(self, reference_date: str | None = None) -> dict[str, list[dict[str, Any]]]:
        reference_dt = self.parse_date(reference_date or self.today())
        loans = self.list_loans(include_paid=False, reference_date=reference_date)
        due_today: list[dict[str, Any]] = []
        due_tomorrow: list[dict[str, Any]] = []
        overdue: list[dict[str, Any]] = []
        schedule: list[dict[str, Any]] = []

        for loan in loans:
            due_dt = self.parse_date(loan["due_date"])
            loan["category"] = ""
            if loan["status"] == "Atrasado":
                loan["category"] = "Atrasado"
                overdue.append(loan)
            elif due_dt == reference_dt:
                loan["category"] = "Vence hoje"
                due_today.append(loan)
            elif due_dt == reference_dt + timedelta(days=1):
                loan["category"] = "Vence amanha"
                due_tomorrow.append(loan)

            if due_dt >= reference_dt - timedelta(days=7):
                schedule.append(loan)

        schedule.sort(key=lambda item: (item["due_date"], item["id"]))
        return {
            "due_today": due_today,
            "due_tomorrow": due_tomorrow,
            "overdue": overdue,
            "schedule": schedule[:20],
        }

    def generate_collection_message(self, loan_id: int, reference_date: str | None = None) -> str:
        loan = self.get_loan(loan_id, reference_date=reference_date)
        due_date = self.parse_date(loan["due_date"]).strftime("%d/%m/%Y")
        balance = f"R$ {loan['current_balance']:.2f}"
        base_message = (
            f"Ola, {loan['customer_name']}. "
            f"Seu emprestimo #{loan['id']} vence em {due_date} "
            f"e o saldo atual e {balance}. "
        )
        if loan["status"] == "Atrasado":
            base_message += (
                f"O contrato esta atrasado ha {loan['days_overdue']} dia(s), "
                f"com multa de R$ {loan['late_fee']:.2f} e mora de R$ {loan['mora_interest']:.2f}. "
            )
        elif loan["status"] == "Renegociado":
            base_message += "Este contrato esta marcado como renegociado. "
        base_message += "Entre em contato para regularizar o pagamento."
        return base_message

    def open_whatsapp_message(self, loan_id: int, reference_date: str | None = None) -> str:
        loan = self.get_loan(loan_id, reference_date=reference_date)
        phone = self.sanitize_phone(loan["customer_phone"])
        if not phone:
            raise ValueError("O cliente nao possui telefone valido para WhatsApp.")
        message = self.generate_collection_message(loan_id, reference_date=reference_date)
        url = f"https://wa.me/{phone}?text={urllib.parse.quote(message)}"
        webbrowser.open(url)
        return url

    def export_overdue_loans_csv(self, reference_date: str | None = None) -> Path:
        alerts = self.get_alerts(reference_date=reference_date)
        output_path = EXPORTS_DIR / f"devedores_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
        with output_path.open("w", newline="", encoding="utf-8") as csv_file:
            writer = csv.writer(csv_file, delimiter=";")
            writer.writerow(
                [
                    "emprestimo_id",
                    "cliente",
                    "telefone",
                    "vencimento",
                    "saldo_atual",
                    "multa",
                    "mora",
                    "status",
                ]
            )
            for loan in alerts["overdue"]:
                writer.writerow(
                    [
                        loan["id"],
                        loan["customer_name"],
                        loan["customer_phone"],
                        loan["due_date"],
                        f"{loan['current_balance']:.2f}",
                        f"{loan['late_fee']:.2f}",
                        f"{loan['mora_interest']:.2f}",
                        loan["status"],
                    ]
                )
        return output_path

    def generate_debt_receipt(self, loan_id: int, reference_date: str | None = None) -> Path:
        loan = self.get_loan(loan_id, reference_date=reference_date)
        payments = self.list_payments(loan_id=loan_id)
        output_path = EXPORTS_DIR / f"divida_{loan_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"
        with output_path.open("w", encoding="utf-8") as text_file:
            text_file.write("Comprovante de divida\n")
            text_file.write("=====================\n\n")
            text_file.write(f"Cliente: {loan['customer_name']}\n")
            text_file.write(f"Telefone: {loan['customer_phone']}\n")
            text_file.write(f"Emprestimo: #{loan['id']}\n")
            text_file.write(f"Data do emprestimo: {loan['loan_date']}\n")
            text_file.write(f"Vencimento: {loan['due_date']}\n")
            text_file.write(f"Status: {loan['status']}\n")
            text_file.write(f"Valor emprestado: R$ {loan['principal_amount']:.2f}\n")
            text_file.write(f"Total contratado: R$ {loan['total_amount_due']:.2f}\n")
            text_file.write(f"Dias em atraso: {loan['days_overdue']}\n")
            text_file.write(f"Multa atual: R$ {loan['late_fee']:.2f}\n")
            text_file.write(f"Juros de mora: R$ {loan['mora_interest']:.2f}\n")
            text_file.write(f"Saldo atual: R$ {loan['current_balance']:.2f}\n\n")
            text_file.write("Pagamentos registrados\n")
            text_file.write("----------------------\n")
            if not payments:
                text_file.write("Nenhum pagamento registrado.\n")
            else:
                for payment in payments:
                    text_file.write(
                        f"{payment['payment_date']} | {payment['payment_method']} | "
                        f"R$ {payment['amount_paid']:.2f} | saldo R$ {payment['remaining_balance']:.2f}\n"
                    )
        return output_path
