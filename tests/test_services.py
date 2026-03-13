from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

from app.database import Database
from app.services import CobrancaService


class CobrancaServiceTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        db_path = Path(self.temp_dir.name) / "test.db"
        self.service = CobrancaService(Database(db_path))

    def tearDown(self) -> None:
        self.temp_dir.cleanup()

    def test_creates_customer_loan_and_payment_flow(self) -> None:
        customer_id = self.service.add_customer(
            full_name="Maria da Silva",
            phone="(71) 99999-0000",
            score=4,
            suggested_credit_limit=2500,
        )
        self.assertGreater(customer_id, 0)

        loan_id = self.service.create_loan(
            customer_id=customer_id,
            principal_amount=1000,
            interest_rate=10,
            interest_type="mensal",
            loan_date="2026-03-01",
            due_date="2026-04-01",
            payment_type="pagamento_unico",
        )

        loan = self.service.get_loan(loan_id, reference_date="2026-03-10")
        self.assertEqual(loan["status"], "Ativo")
        self.assertAlmostEqual(loan["total_amount_due"], 1100.0)
        self.assertAlmostEqual(loan["current_balance"], 1100.0)

        payment_id = self.service.add_payment(
            loan_id=loan_id,
            amount_paid=500,
            payment_date="2026-03-15",
            payment_method="PIX",
        )
        self.assertGreater(payment_id, 0)

        partially_paid = self.service.get_loan(loan_id, reference_date="2026-03-15")
        self.assertEqual(partially_paid["status"], "Ativo")
        self.assertAlmostEqual(partially_paid["current_balance"], 600.0)

        self.service.add_payment(
            loan_id=loan_id,
            amount_paid=600,
            payment_date="2026-03-20",
            payment_method="Dinheiro",
        )
        paid_loan = self.service.get_loan(loan_id, reference_date="2026-03-20")
        self.assertEqual(paid_loan["status"], "Pago")
        self.assertAlmostEqual(paid_loan["current_balance"], 0.0)

    def test_applies_late_fee_and_exports_overdue_csv(self) -> None:
        customer_id = self.service.add_customer(
            full_name="Joao Souza",
            phone="71988887777",
        )
        loan_id = self.service.create_loan(
            customer_id=customer_id,
            principal_amount=500,
            interest_rate=5,
            interest_type="fixo",
            loan_date="2026-01-01",
            due_date="2026-01-10",
            payment_type="pagamento_unico",
        )

        overdue = self.service.get_loan(loan_id, reference_date="2026-01-20")
        self.assertEqual(overdue["status"], "Atrasado")
        self.assertAlmostEqual(overdue["late_fee"], 10.5)
        self.assertAlmostEqual(overdue["mora_interest"], 17.33)
        self.assertAlmostEqual(overdue["current_balance"], 552.83)

        export_path = self.service.export_overdue_loans_csv(reference_date="2026-01-20")
        self.assertTrue(export_path.exists())
        self.assertIn("devedores_", export_path.name)

    def test_generates_dashboard_metrics(self) -> None:
        customer_a = self.service.add_customer(full_name="Ana", phone="11111111111")
        customer_b = self.service.add_customer(full_name="Beto", phone="22222222222")

        loan_a = self.service.create_loan(
            customer_id=customer_a,
            principal_amount=800,
            interest_rate=10,
            interest_type="fixo",
            loan_date="2026-02-01",
            due_date="2026-02-28",
            payment_type="pagamento_unico",
        )
        self.service.create_loan(
            customer_id=customer_b,
            principal_amount=300,
            interest_rate=7,
            interest_type="fixo",
            loan_date="2026-02-01",
            due_date="2026-02-15",
            payment_type="pagamento_unico",
        )
        self.service.add_payment(
            loan_id=loan_a,
            amount_paid=200,
            payment_date="2026-02-10",
            payment_method="Transferencia",
        )

        dashboard = self.service.get_dashboard(reference_date="2026-03-01")
        self.assertAlmostEqual(dashboard["total_emprestado"], 1100.0)
        self.assertAlmostEqual(dashboard["total_recebido"], 200.0)
        self.assertEqual(dashboard["clientes_ativos"], 2)
        self.assertEqual(dashboard["clientes_inadimplentes"], 2)
        self.assertEqual(dashboard["atrasados"], 2)

    def test_builds_customer_summary_and_renews_loan(self) -> None:
        customer_id = self.service.add_customer(
            full_name="Carlos Lima",
            phone="71977776666",
            score=2,
        )
        loan_id = self.service.create_loan(
            customer_id=customer_id,
            principal_amount=1000,
            interest_rate=10,
            interest_type="fixo",
            loan_date="2026-01-01",
            due_date="2026-01-10",
            payment_type="pagamento_unico",
        )
        self.service.add_payment(
            loan_id=loan_id,
            amount_paid=200,
            payment_date="2026-01-05",
            payment_method="PIX",
        )

        customer = self.service.get_customer(customer_id)
        self.assertAlmostEqual(customer["summary"]["total_emprestado"], 1000.0)
        self.assertAlmostEqual(customer["summary"]["total_pago"], 200.0)
        self.assertEqual(customer["summary"]["emprestimos_ativos"], 1)

        renewed_id = self.service.renew_loan(
            loan_id=loan_id,
            new_due_date="2026-02-15",
            new_interest_rate=12,
            new_interest_type="fixo",
            reference_date="2026-01-20",
        )
        original = self.service.get_loan(loan_id, reference_date="2026-01-20")
        renewed = self.service.get_loan(renewed_id, reference_date="2026-01-20")

        self.assertEqual(original["status"], "Renegociado")
        self.assertEqual(renewed["status"], "Ativo")
        self.assertAlmostEqual(renewed["principal_amount"], original["current_balance"])


if __name__ == "__main__":
    unittest.main()
