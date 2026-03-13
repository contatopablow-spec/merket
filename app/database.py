from __future__ import annotations

import sqlite3
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB_PATH = BASE_DIR / "cobranca.db"


class Database:
    def __init__(self, db_path: Path | str = DEFAULT_DB_PATH) -> None:
        self.db_path = Path(db_path)

    def connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.db_path)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys = ON")
        return connection

    def initialize(self) -> None:
        connection = self.connect()
        try:
            connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS customers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    full_name TEXT NOT NULL,
                    phone TEXT NOT NULL,
                    document TEXT,
                    address TEXT,
                    attachment_path TEXT,
                    notes TEXT,
                    alternate_contact TEXT,
                    score INTEGER NOT NULL DEFAULT 3 CHECK(score BETWEEN 1 AND 5),
                    suggested_credit_limit REAL NOT NULL DEFAULT 0,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS loans (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    customer_id INTEGER NOT NULL,
                    principal_amount REAL NOT NULL,
                    interest_rate REAL NOT NULL,
                    interest_type TEXT NOT NULL CHECK(interest_type IN ('diario', 'semanal', 'mensal', 'fixo')),
                    loan_date TEXT NOT NULL,
                    due_date TEXT NOT NULL,
                    total_amount_due REAL NOT NULL,
                    payment_type TEXT NOT NULL CHECK(payment_type IN ('parcela', 'pagamento_unico')),
                    status TEXT NOT NULL CHECK(status IN ('Ativo', 'Pago', 'Atrasado', 'Renegociado')),
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS payments (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    loan_id INTEGER NOT NULL,
                    amount_paid REAL NOT NULL,
                    payment_date TEXT NOT NULL,
                    payment_method TEXT NOT NULL CHECK(payment_method IN ('PIX', 'Dinheiro', 'Transferencia')),
                    remaining_balance REAL NOT NULL,
                    late_fee_applied REAL NOT NULL DEFAULT 0,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (loan_id) REFERENCES loans(id) ON DELETE CASCADE
                );

                CREATE INDEX IF NOT EXISTS idx_loans_customer ON loans(customer_id);
                CREATE INDEX IF NOT EXISTS idx_loans_due_date ON loans(due_date);
                CREATE INDEX IF NOT EXISTS idx_payments_loan ON payments(loan_id);
                """
            )
            connection.commit()
        finally:
            connection.close()
