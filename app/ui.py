from __future__ import annotations

import tkinter as tk
from datetime import date, timedelta
from tkinter import filedialog, messagebox, ttk

from .services import CobrancaService, INTEREST_TYPES, PAYMENT_METHODS, PAYMENT_TYPES


class CobrancaApp(tk.Tk):
    COLORS = {
        "bg": "#eef3f8",
        "surface": "#ffffff",
        "border": "#ced7e2",
        "text": "#1f2937",
        "muted": "#64748b",
        "accent": "#0f766e",
        "accent_soft": "#dff4f2",
        "danger": "#b91c1c",
        "danger_soft": "#fee2e2",
        "warning": "#b45309",
        "warning_soft": "#ffedd5",
        "info": "#1d4ed8",
        "info_soft": "#dbeafe",
        "success": "#15803d",
        "success_soft": "#dcfce7",
        "reneg": "#6d28d9",
        "reneg_soft": "#ede9fe",
    }

    SCORE_TAGS = {
        1: "score_1",
        2: "score_2",
        3: "score_3",
        4: "score_4",
        5: "score_5",
    }

    STATUS_TAGS = {
        "Pago": "status_pago",
        "Ativo": "status_ativo",
        "Atrasado": "status_atrasado",
        "Renegociado": "status_renegociado",
    }

    def __init__(self, service: CobrancaService | None = None) -> None:
        super().__init__()
        self.service = service or CobrancaService()
        self.title("Controle de Cobranca")
        self.geometry("1460x900")
        self.minsize(1240, 780)
        self.configure(bg=self.COLORS["bg"])

        self.selected_customer_id: int | None = None
        self.selected_loan_id: int | None = None
        self.selected_alert_loan_id: int | None = None

        self.search_var = tk.StringVar()

        self._configure_style()
        self._build_layout()
        self.refresh_all()

    def _configure_style(self) -> None:
        self.option_add("*Font", "{Segoe UI} 10")
        style = ttk.Style(self)
        style.theme_use("clam")

        style.configure("App.TFrame", background=self.COLORS["bg"])
        style.configure("Surface.TFrame", background=self.COLORS["surface"])
        style.configure("Toolbar.TFrame", background=self.COLORS["bg"])
        style.configure(
            "Card.TLabelframe",
            background=self.COLORS["surface"],
            bordercolor=self.COLORS["border"],
            lightcolor=self.COLORS["border"],
            darkcolor=self.COLORS["border"],
            relief="solid",
            borderwidth=1,
            padding=14,
        )
        style.configure(
            "Card.TLabelframe.Label",
            background=self.COLORS["surface"],
            foreground=self.COLORS["text"],
            font=("Segoe UI", 10, "bold"),
        )
        style.configure("TLabel", background=self.COLORS["surface"], foreground=self.COLORS["text"])
        style.configure("Muted.TLabel", background=self.COLORS["surface"], foreground=self.COLORS["muted"])
        style.configure(
            "Title.TLabel",
            background=self.COLORS["bg"],
            foreground=self.COLORS["text"],
            font=("Segoe UI Semibold", 16),
        )
        style.configure(
            "Subtitle.TLabel",
            background=self.COLORS["bg"],
            foreground=self.COLORS["muted"],
        )
        style.configure(
            "Accent.TButton",
            background=self.COLORS["accent"],
            foreground="white",
            borderwidth=0,
            padding=(12, 8),
            font=("Segoe UI", 10, "bold"),
        )
        style.map(
            "Accent.TButton",
            background=[("active", "#0b5f59"), ("pressed", "#094f4b")],
        )
        style.configure("TButton", padding=(10, 7))
        style.configure("TNotebook", background=self.COLORS["bg"], borderwidth=0)
        style.configure(
            "TNotebook.Tab",
            padding=(16, 9),
            background="#d9e2ec",
            foreground=self.COLORS["text"],
        )
        style.map("TNotebook.Tab", background=[("selected", self.COLORS["surface"])])
        style.configure(
            "Treeview",
            background=self.COLORS["surface"],
            fieldbackground=self.COLORS["surface"],
            foreground=self.COLORS["text"],
            bordercolor=self.COLORS["border"],
            rowheight=28,
        )
        style.configure(
            "Treeview.Heading",
            background="#e2e8f0",
            foreground=self.COLORS["text"],
            relief="flat",
            font=("Segoe UI", 10, "bold"),
        )
        style.map(
            "Treeview",
            background=[("selected", "#cde7ff")],
            foreground=[("selected", self.COLORS["text"])],
        )
        style.configure(
            "Search.TEntry",
            fieldbackground=self.COLORS["surface"],
            bordercolor=self.COLORS["border"],
            lightcolor=self.COLORS["border"],
            darkcolor=self.COLORS["border"],
            padding=(8, 6),
        )

    def _build_layout(self) -> None:
        root = ttk.Frame(self, style="App.TFrame", padding=14)
        root.pack(fill="both", expand=True)
        root.columnconfigure(0, weight=1)
        root.rowconfigure(1, weight=1)

        toolbar = ttk.Frame(root, style="Toolbar.TFrame")
        toolbar.grid(row=0, column=0, sticky="ew", pady=(0, 10))
        toolbar.columnconfigure(1, weight=1)
        ttk.Label(toolbar, text="App local de cobranca", style="Title.TLabel").grid(row=0, column=0, sticky="w")
        ttk.Label(
            toolbar,
            text="Clientes, emprestimos, pagamentos e alertas operacionais.",
            style="Subtitle.TLabel",
        ).grid(row=1, column=0, sticky="w")
        search_entry = ttk.Entry(toolbar, textvariable=self.search_var, width=36, style="Search.TEntry")
        search_entry.grid(row=0, column=1, rowspan=2, sticky="e", padx=(12, 8))
        search_entry.bind("<KeyRelease>", lambda _event: self.refresh_all())
        ttk.Button(toolbar, text="Buscar", command=self.refresh_all).grid(row=0, column=2, rowspan=2, padx=(0, 8))
        ttk.Button(toolbar, text="Limpar", command=self._clear_search).grid(row=0, column=3, rowspan=2)

        notebook = ttk.Notebook(root)
        notebook.grid(row=1, column=0, sticky="nsew")
        self.notebook = notebook

        self.dashboard_tab = ttk.Frame(notebook, style="App.TFrame")
        self.clients_tab = ttk.Frame(notebook, style="App.TFrame")
        self.loans_tab = ttk.Frame(notebook, style="App.TFrame")
        self.payments_tab = ttk.Frame(notebook, style="App.TFrame")
        self.alerts_tab = ttk.Frame(notebook, style="App.TFrame")

        notebook.add(self.dashboard_tab, text="Dashboard")
        notebook.add(self.clients_tab, text="Clientes")
        notebook.add(self.loans_tab, text="Emprestimos")
        notebook.add(self.payments_tab, text="Pagamentos")
        notebook.add(self.alerts_tab, text="Alertas")

        self._build_dashboard_tab()
        self._build_clients_tab()
        self._build_loans_tab()
        self._build_payments_tab()
        self._build_alerts_tab()

    def _build_dashboard_tab(self) -> None:
        container = self.dashboard_tab
        container.columnconfigure(0, weight=1)
        container.rowconfigure(1, weight=1)
        container.rowconfigure(2, weight=1)

        header = ttk.Frame(container, style="App.TFrame")
        header.grid(row=0, column=0, sticky="ew", padx=8, pady=(8, 6))
        header.columnconfigure(0, weight=1)
        ttk.Label(header, text="Painel principal", style="Title.TLabel").grid(row=0, column=0, sticky="w")
        self.dashboard_story_var = tk.StringVar(value="")
        ttk.Label(header, textvariable=self.dashboard_story_var, style="Subtitle.TLabel").grid(
            row=1, column=0, sticky="w"
        )
        ttk.Button(header, text="Atualizar", command=self.refresh_all, style="Accent.TButton").grid(
            row=0, column=1, rowspan=2, sticky="e"
        )

        metrics = ttk.Frame(container, style="App.TFrame")
        metrics.grid(row=1, column=0, sticky="nsew", padx=8)
        for index in range(4):
            metrics.columnconfigure(index, weight=1)
        for index in range(2):
            metrics.rowconfigure(index, weight=1)

        self.dashboard_vars: dict[str, tk.StringVar] = {}
        dashboard_cards = [
            ("Vence hoje", "vence_hoje"),
            ("Vence amanha", "vence_amanha"),
            ("Atrasados", "atrasados"),
            ("Clientes ativos", "clientes_ativos"),
            ("Total emprestado", "total_emprestado"),
            ("Total a receber", "total_a_receber"),
            ("Total recebido", "total_recebido"),
            ("Lucro estimado", "lucro_estimado"),
        ]
        for index, (label, key) in enumerate(dashboard_cards):
            card = ttk.LabelFrame(metrics, text=label, style="Card.TLabelframe")
            card.grid(row=index // 4, column=index % 4, sticky="nsew", padx=6, pady=6)
            value_var = tk.StringVar(value="-")
            self.dashboard_vars[key] = value_var
            ttk.Label(card, textvariable=value_var, font=("Segoe UI Semibold", 18)).pack(anchor="w")

        lower = ttk.Frame(container, style="App.TFrame")
        lower.grid(row=2, column=0, sticky="nsew", padx=8, pady=(6, 8))
        lower.columnconfigure(0, weight=1)
        lower.columnconfigure(1, weight=1)
        lower.rowconfigure(0, weight=1)

        left = ttk.LabelFrame(lower, text="Agenda de cobranca", style="Card.TLabelframe")
        left.grid(row=0, column=0, sticky="nsew", padx=(0, 6))
        left.columnconfigure(0, weight=1)
        left.rowconfigure(0, weight=1)
        self.dashboard_schedule_tree = self._build_tree(
            left,
            ("categoria", "cliente", "vencimento", "saldo", "status"),
            height=12,
        )
        self.dashboard_schedule_tree.grid(row=0, column=0, sticky="nsew")
        self._set_headings(
            self.dashboard_schedule_tree,
            {
                "categoria": "Categoria",
                "cliente": "Cliente",
                "vencimento": "Vencimento",
                "saldo": "Saldo",
                "status": "Status",
            },
        )
        self._attach_scrollbar(left, self.dashboard_schedule_tree)
        self._configure_status_tags(self.dashboard_schedule_tree)

        right = ttk.LabelFrame(lower, text="Alertas rapidos", style="Card.TLabelframe")
        right.grid(row=0, column=1, sticky="nsew", padx=(6, 0))
        right.columnconfigure(0, weight=1)
        right.rowconfigure(0, weight=1)
        self.dashboard_alerts_text = tk.Text(
            right,
            height=12,
            wrap="word",
            relief="flat",
            bg=self.COLORS["surface"],
            fg=self.COLORS["text"],
        )
        self.dashboard_alerts_text.grid(row=0, column=0, sticky="nsew")

    def _build_clients_tab(self) -> None:
        container = self.clients_tab
        container.columnconfigure(1, weight=1)
        container.rowconfigure(0, weight=1)

        form_panel = ttk.LabelFrame(container, text="Cadastro de cliente", style="Card.TLabelframe")
        form_panel.grid(row=0, column=0, sticky="ns", padx=(8, 6), pady=8)
        form_panel.columnconfigure(0, weight=1)
        form_panel.rowconfigure(0, weight=1)

        form_canvas = tk.Canvas(
            form_panel,
            bg=self.COLORS["surface"],
            highlightthickness=0,
            bd=0,
            width=320,
        )
        form_canvas.grid(row=0, column=0, sticky="nsew")
        form_scroll = ttk.Scrollbar(form_panel, orient="vertical", command=form_canvas.yview)
        form_scroll.grid(row=0, column=1, sticky="ns")
        form_canvas.configure(yscrollcommand=form_scroll.set)

        form = ttk.Frame(form_canvas, style="Surface.TFrame")
        form.columnconfigure(0, weight=1)
        form.columnconfigure(1, weight=1)
        form_window = form_canvas.create_window((0, 0), window=form, anchor="nw")

        def _update_form_scroll(_event: tk.Event | None = None) -> None:
            form_canvas.configure(scrollregion=form_canvas.bbox("all"))

        def _resize_form(_event: tk.Event) -> None:
            form_canvas.itemconfigure(form_window, width=_event.width)

        def _bind_form_wheel(_event: tk.Event) -> None:
            form_canvas.bind_all("<MouseWheel>", _on_form_wheel)

        def _unbind_form_wheel(_event: tk.Event) -> None:
            form_canvas.unbind_all("<MouseWheel>")

        def _on_form_wheel(event: tk.Event) -> None:
            form_canvas.yview_scroll(int(-event.delta / 120), "units")

        form.bind("<Configure>", _update_form_scroll)
        form_canvas.bind("<Configure>", _resize_form)
        form_canvas.bind("<Enter>", _bind_form_wheel)
        form_canvas.bind("<Leave>", _unbind_form_wheel)

        self.customer_name_var = tk.StringVar()
        self.customer_phone_var = tk.StringVar()
        self.customer_document_var = tk.StringVar()
        self.customer_address_var = tk.StringVar()
        self.customer_attachment_var = tk.StringVar()
        self.customer_alt_contact_var = tk.StringVar()
        self.customer_score_var = tk.StringVar(value="3")
        self.customer_limit_var = tk.StringVar(value="0")

        row = 0
        row = self._labeled_entry(form, "Nome completo", self.customer_name_var, row)
        row = self._labeled_entry(form, "Telefone / WhatsApp", self.customer_phone_var, row)
        row = self._labeled_entry(form, "Documento", self.customer_document_var, row)
        row = self._labeled_entry(form, "Endereco", self.customer_address_var, row)
        row = self._labeled_entry(form, "Contato alternativo", self.customer_alt_contact_var, row)
        row = self._labeled_entry(form, "Score (1-5)", self.customer_score_var, row)
        row = self._labeled_entry(form, "Limite sugerido", self.customer_limit_var, row)

        ttk.Label(form, text="Anexo").grid(row=row, column=0, columnspan=2, sticky="w", pady=(10, 4))
        ttk.Entry(form, textvariable=self.customer_attachment_var, style="Search.TEntry").grid(
            row=row + 1, column=0, sticky="ew", padx=(0, 6)
        )
        ttk.Button(form, text="Escolher arquivo", command=self._pick_attachment).grid(row=row + 1, column=1, sticky="ew")
        row += 2

        ttk.Label(form, text="Observacoes").grid(row=row, column=0, columnspan=2, sticky="w", pady=(10, 4))
        self.customer_notes_text = tk.Text(
            form,
            width=28,
            height=5,
            wrap="word",
            relief="flat",
            bg=self.COLORS["surface"],
            fg=self.COLORS["text"],
            highlightthickness=1,
            highlightbackground=self.COLORS["border"],
        )
        self.customer_notes_text.grid(row=row + 1, column=0, columnspan=2, sticky="ew")
        row += 2
        form.grid_rowconfigure(row, minsize=44)
        ttk.Button(form, text="Salvar cliente", command=self._save_customer, style="Accent.TButton").grid(
            row=row, column=0, columnspan=2, sticky="ew", pady=(12, 0)
        )

        right = ttk.Frame(container, style="App.TFrame")
        right.grid(row=0, column=1, sticky="nsew", padx=(6, 8), pady=8)
        right.columnconfigure(0, weight=1)
        right.rowconfigure(1, weight=1)
        right.rowconfigure(2, weight=1)

        actions = ttk.Frame(right, style="App.TFrame")
        actions.grid(row=0, column=0, sticky="ew", pady=(0, 6))
        actions.columnconfigure(0, weight=1)
        ttk.Label(actions, text="Clientes cadastrados", style="Title.TLabel").grid(row=0, column=0, sticky="w")
        ttk.Button(actions, text="Atualizar lista", command=self.refresh_customers).grid(row=0, column=1, sticky="e")

        customers_panel = ttk.LabelFrame(right, text="Base de clientes", style="Card.TLabelframe")
        customers_panel.grid(row=1, column=0, sticky="nsew")
        customers_panel.columnconfigure(0, weight=1)
        customers_panel.rowconfigure(0, weight=1)
        self.customers_tree = self._build_tree(
            customers_panel,
            ("id", "nome", "telefone", "score", "saldo", "ativos", "atrasos"),
            height=14,
        )
        self.customers_tree.grid(row=0, column=0, sticky="nsew")
        self._set_headings(
            self.customers_tree,
            {
                "id": "ID",
                "nome": "Cliente",
                "telefone": "Telefone",
                "score": "Score",
                "saldo": "Saldo aberto",
                "ativos": "Ativos",
                "atrasos": "Atrasos",
            },
        )
        self._attach_scrollbar(customers_panel, self.customers_tree)
        self._configure_customer_tags(self.customers_tree)
        self.customers_tree.bind("<<TreeviewSelect>>", self._on_customer_selected)

        detail = ttk.LabelFrame(right, text="Resumo do cliente", style="Card.TLabelframe")
        detail.grid(row=2, column=0, sticky="nsew", pady=(8, 0))
        detail.columnconfigure(0, weight=1)
        detail.rowconfigure(1, weight=1)

        cards = ttk.Frame(detail, style="Surface.TFrame")
        cards.grid(row=0, column=0, sticky="ew", pady=(0, 8))
        for index in range(3):
            cards.columnconfigure(index, weight=1)
        self.customer_summary_vars: dict[str, tk.StringVar] = {}
        summary_cards = [
            ("Score", "score"),
            ("Saldo atual", "saldo_em_aberto"),
            ("Ativos", "emprestimos_ativos"),
            ("Atrasos", "atrasos"),
            ("Total emprestado", "total_emprestado"),
            ("Total pago", "total_pago"),
        ]
        for index, (label, key) in enumerate(summary_cards):
            card = ttk.LabelFrame(cards, text=label, style="Card.TLabelframe")
            card.grid(row=index // 3, column=index % 3, sticky="nsew", padx=4, pady=4)
            value_var = tk.StringVar(value="-")
            self.customer_summary_vars[key] = value_var
            ttk.Label(card, textvariable=value_var, font=("Segoe UI Semibold", 14)).pack(anchor="w")

        self.customer_detail_text = tk.Text(
            detail,
            height=12,
            wrap="word",
            relief="flat",
            bg=self.COLORS["surface"],
            fg=self.COLORS["text"],
        )
        self.customer_detail_text.grid(row=1, column=0, sticky="nsew")

    def _build_loans_tab(self) -> None:
        container = self.loans_tab
        container.columnconfigure(1, weight=1)
        container.rowconfigure(0, weight=1)

        form = ttk.LabelFrame(container, text="Novo emprestimo", style="Card.TLabelframe")
        form.grid(row=0, column=0, sticky="ns", padx=(8, 6), pady=8)
        form.columnconfigure(0, weight=1)
        form.columnconfigure(1, weight=1)

        self.loan_customer_var = tk.StringVar()
        self.loan_principal_var = tk.StringVar(value="0")
        self.loan_interest_rate_var = tk.StringVar(value="0")
        self.loan_interest_type_var = tk.StringVar(value=INTEREST_TYPES[0])
        self.loan_date_var = tk.StringVar(value=date.today().strftime("%Y-%m-%d"))
        self.loan_due_date_var = tk.StringVar(value=(date.today() + timedelta(days=30)).strftime("%Y-%m-%d"))
        self.loan_payment_type_var = tk.StringVar(value=PAYMENT_TYPES[0])
        self.loan_preview_var = tk.StringVar(value="Total estimado: R$ 0,00")

        row = 0
        ttk.Label(form, text="Cliente").grid(row=row, column=0, columnspan=2, sticky="w", pady=(0, 4))
        self.loan_customer_combo = ttk.Combobox(form, textvariable=self.loan_customer_var, state="readonly")
        self.loan_customer_combo.grid(row=row + 1, column=0, columnspan=2, sticky="ew")
        row += 2
        row = self._labeled_entry(form, "Valor emprestado", self.loan_principal_var, row)
        row = self._labeled_entry(form, "Taxa de juros (%)", self.loan_interest_rate_var, row)

        ttk.Label(form, text="Tipo de juros").grid(row=row, column=0, columnspan=2, sticky="w", pady=(10, 4))
        ttk.Combobox(form, textvariable=self.loan_interest_type_var, values=INTEREST_TYPES, state="readonly").grid(
            row=row + 1, column=0, columnspan=2, sticky="ew"
        )
        row += 2
        row = self._labeled_entry(form, "Data do emprestimo", self.loan_date_var, row)
        row = self._labeled_entry(form, "Data de vencimento", self.loan_due_date_var, row)

        ttk.Label(form, text="Pagamento").grid(row=row, column=0, columnspan=2, sticky="w", pady=(10, 4))
        ttk.Combobox(form, textvariable=self.loan_payment_type_var, values=PAYMENT_TYPES, state="readonly").grid(
            row=row + 1, column=0, columnspan=2, sticky="ew"
        )
        row += 2
        ttk.Button(form, text="Simular total", command=self._simulate_loan_total).grid(
            row=row, column=0, columnspan=2, sticky="ew", pady=(8, 6)
        )
        row += 1
        ttk.Label(form, textvariable=self.loan_preview_var).grid(row=row, column=0, columnspan=2, sticky="w")
        row += 1
        ttk.Button(form, text="Salvar emprestimo", command=self._save_loan, style="Accent.TButton").grid(
            row=row, column=0, columnspan=2, sticky="ew", pady=(12, 0)
        )

        right = ttk.Frame(container, style="App.TFrame")
        right.grid(row=0, column=1, sticky="nsew", padx=(6, 8), pady=8)
        right.columnconfigure(0, weight=1)
        right.rowconfigure(1, weight=1)
        right.rowconfigure(2, weight=1)

        actions = ttk.Frame(right, style="App.TFrame")
        actions.grid(row=0, column=0, sticky="ew", pady=(0, 6))
        actions.columnconfigure(0, weight=1)
        ttk.Label(actions, text="Emprestimos", style="Title.TLabel").grid(row=0, column=0, sticky="w")
        ttk.Button(actions, text="Atualizar lista", command=self.refresh_loans).grid(row=0, column=1, padx=4)
        ttk.Button(actions, text="Renovar divida", command=self._open_renew_dialog).grid(row=0, column=2, padx=4)
        ttk.Button(actions, text="Marcar renegociado", command=self._mark_renegotiated).grid(row=0, column=3, padx=4)
        ttk.Button(actions, text="Gerar comprovante", command=self._generate_receipt_from_loan).grid(
            row=0, column=4, padx=4
        )

        loans_panel = ttk.LabelFrame(right, text="Carteira ativa", style="Card.TLabelframe")
        loans_panel.grid(row=1, column=0, sticky="nsew")
        loans_panel.columnconfigure(0, weight=1)
        loans_panel.rowconfigure(0, weight=1)
        self.loans_tree = self._build_tree(
            loans_panel,
            ("id", "cliente", "principal", "total", "vencimento", "saldo", "status"),
            height=14,
        )
        self.loans_tree.grid(row=0, column=0, sticky="nsew")
        self._set_headings(
            self.loans_tree,
            {
                "id": "ID",
                "cliente": "Cliente",
                "principal": "Principal",
                "total": "Total",
                "vencimento": "Vencimento",
                "saldo": "Saldo",
                "status": "Status",
            },
        )
        self._attach_scrollbar(loans_panel, self.loans_tree)
        self._configure_status_tags(self.loans_tree)
        self.loans_tree.bind("<<TreeviewSelect>>", self._on_loan_selected)

        detail = ttk.LabelFrame(right, text="Detalhes e cobranca", style="Card.TLabelframe")
        detail.grid(row=2, column=0, sticky="nsew", pady=(8, 0))
        detail.columnconfigure(0, weight=1)
        detail.rowconfigure(0, weight=1)
        self.loan_detail_text = tk.Text(
            detail,
            height=12,
            wrap="word",
            relief="flat",
            bg=self.COLORS["surface"],
            fg=self.COLORS["text"],
        )
        self.loan_detail_text.grid(row=0, column=0, sticky="nsew")

        loan_actions = ttk.Frame(detail, style="Surface.TFrame")
        loan_actions.grid(row=1, column=0, sticky="ew", pady=(8, 0))
        loan_actions.columnconfigure(0, weight=1)
        loan_actions.columnconfigure(1, weight=1)
        ttk.Button(loan_actions, text="Abrir WhatsApp", command=self._open_whatsapp_from_loan).grid(
            row=0, column=0, sticky="ew", padx=(0, 4)
        )
        ttk.Button(loan_actions, text="Copiar mensagem", command=self._copy_loan_message).grid(
            row=0, column=1, sticky="ew", padx=(4, 0)
        )

    def _build_payments_tab(self) -> None:
        container = self.payments_tab
        container.columnconfigure(1, weight=1)
        container.rowconfigure(0, weight=1)

        form = ttk.LabelFrame(container, text="Registrar pagamento", style="Card.TLabelframe")
        form.grid(row=0, column=0, sticky="ns", padx=(8, 6), pady=8)
        form.columnconfigure(0, weight=1)
        form.columnconfigure(1, weight=1)

        self.payment_loan_var = tk.StringVar()
        self.payment_amount_var = tk.StringVar(value="0")
        self.payment_date_var = tk.StringVar(value=date.today().strftime("%Y-%m-%d"))
        self.payment_method_var = tk.StringVar(value=PAYMENT_METHODS[0])
        self.payment_summary_var = tk.StringVar(value="Selecione um emprestimo em aberto.")

        row = 0
        ttk.Label(form, text="Emprestimo").grid(row=row, column=0, columnspan=2, sticky="w", pady=(0, 4))
        self.payment_loan_combo = ttk.Combobox(form, textvariable=self.payment_loan_var, state="readonly")
        self.payment_loan_combo.grid(row=row + 1, column=0, columnspan=2, sticky="ew")
        self.payment_loan_combo.bind("<<ComboboxSelected>>", self._update_payment_summary)
        row += 2
        row = self._labeled_entry(form, "Valor pago", self.payment_amount_var, row)
        row = self._labeled_entry(form, "Data do pagamento", self.payment_date_var, row)

        ttk.Label(form, text="Forma de pagamento").grid(row=row, column=0, columnspan=2, sticky="w", pady=(10, 4))
        ttk.Combobox(form, textvariable=self.payment_method_var, values=PAYMENT_METHODS, state="readonly").grid(
            row=row + 1, column=0, columnspan=2, sticky="ew"
        )
        row += 2
        ttk.Label(form, textvariable=self.payment_summary_var, wraplength=280, justify="left").grid(
            row=row, column=0, columnspan=2, sticky="w", pady=(8, 8)
        )
        row += 1
        ttk.Button(form, text="Salvar pagamento", command=self._save_payment, style="Accent.TButton").grid(
            row=row, column=0, columnspan=2, sticky="ew"
        )

        right = ttk.Frame(container, style="App.TFrame")
        right.grid(row=0, column=1, sticky="nsew", padx=(6, 8), pady=8)
        right.columnconfigure(0, weight=1)
        right.rowconfigure(1, weight=1)

        actions = ttk.Frame(right, style="App.TFrame")
        actions.grid(row=0, column=0, sticky="ew", pady=(0, 6))
        actions.columnconfigure(0, weight=1)
        ttk.Label(actions, text="Historico de pagamentos", style="Title.TLabel").grid(row=0, column=0, sticky="w")
        ttk.Button(actions, text="Atualizar lista", command=self.refresh_payments).grid(row=0, column=1, sticky="e")

        payments_panel = ttk.LabelFrame(right, text="Pagamentos registrados", style="Card.TLabelframe")
        payments_panel.grid(row=1, column=0, sticky="nsew")
        payments_panel.columnconfigure(0, weight=1)
        payments_panel.rowconfigure(0, weight=1)
        self.payments_tree = self._build_tree(
            payments_panel,
            ("id", "emprestimo", "cliente", "valor", "data", "forma", "saldo"),
            height=18,
        )
        self.payments_tree.grid(row=0, column=0, sticky="nsew")
        self._set_headings(
            self.payments_tree,
            {
                "id": "ID",
                "emprestimo": "Emprestimo",
                "cliente": "Cliente",
                "valor": "Valor",
                "data": "Data",
                "forma": "Forma",
                "saldo": "Saldo restante",
            },
        )
        self._attach_scrollbar(payments_panel, self.payments_tree)

    def _build_alerts_tab(self) -> None:
        container = self.alerts_tab
        container.columnconfigure(0, weight=1)
        container.rowconfigure(1, weight=1)
        container.rowconfigure(2, weight=1)

        actions = ttk.Frame(container, style="App.TFrame")
        actions.grid(row=0, column=0, sticky="ew", padx=8, pady=(8, 6))
        actions.columnconfigure(0, weight=1)
        ttk.Label(actions, text="Alertas operacionais", style="Title.TLabel").grid(row=0, column=0, sticky="w")
        ttk.Button(actions, text="Atualizar alertas", command=self.refresh_alerts).grid(row=0, column=1, padx=4)
        ttk.Button(actions, text="Exportar devedores", command=self._export_overdue).grid(row=0, column=2, padx=4)
        ttk.Button(actions, text="Abrir WhatsApp", command=self._open_whatsapp_from_alert).grid(row=0, column=3, padx=4)
        ttk.Button(actions, text="Gerar comprovante", command=self._generate_receipt_from_alert).grid(
            row=0, column=4, padx=4
        )

        top = ttk.LabelFrame(container, text="Fila de cobranca", style="Card.TLabelframe")
        top.grid(row=1, column=0, sticky="nsew", padx=8)
        top.columnconfigure(0, weight=1)
        top.rowconfigure(0, weight=1)
        self.alerts_tree = self._build_tree(
            top,
            ("categoria", "id", "cliente", "telefone", "vencimento", "saldo", "status"),
            height=12,
        )
        self.alerts_tree.grid(row=0, column=0, sticky="nsew")
        self._set_headings(
            self.alerts_tree,
            {
                "categoria": "Categoria",
                "id": "Emprestimo",
                "cliente": "Cliente",
                "telefone": "Telefone",
                "vencimento": "Vencimento",
                "saldo": "Saldo",
                "status": "Status",
            },
        )
        self._attach_scrollbar(top, self.alerts_tree)
        self._configure_status_tags(self.alerts_tree)
        self.alerts_tree.bind("<<TreeviewSelect>>", self._on_alert_selected)

        bottom = ttk.Frame(container, style="App.TFrame")
        bottom.grid(row=2, column=0, sticky="nsew", padx=8, pady=(8, 8))
        bottom.columnconfigure(0, weight=1)
        bottom.columnconfigure(1, weight=1)
        bottom.rowconfigure(0, weight=1)

        schedule = ttk.LabelFrame(bottom, text="Calendario de cobrancas", style="Card.TLabelframe")
        schedule.grid(row=0, column=0, sticky="nsew", padx=(0, 6))
        schedule.columnconfigure(0, weight=1)
        schedule.rowconfigure(0, weight=1)
        self.schedule_tree = self._build_tree(
            schedule,
            ("id", "cliente", "vencimento", "saldo", "status"),
            height=11,
        )
        self.schedule_tree.grid(row=0, column=0, sticky="nsew")
        self._set_headings(
            self.schedule_tree,
            {
                "id": "Emprestimo",
                "cliente": "Cliente",
                "vencimento": "Vencimento",
                "saldo": "Saldo",
                "status": "Status",
            },
        )
        self._attach_scrollbar(schedule, self.schedule_tree)
        self._configure_status_tags(self.schedule_tree)

        message = ttk.LabelFrame(bottom, text="Mensagem automatica", style="Card.TLabelframe")
        message.grid(row=0, column=1, sticky="nsew", padx=(6, 0))
        message.columnconfigure(0, weight=1)
        message.rowconfigure(0, weight=1)
        self.alert_message_text = tk.Text(
            message,
            wrap="word",
            relief="flat",
            bg=self.COLORS["surface"],
            fg=self.COLORS["text"],
        )
        self.alert_message_text.grid(row=0, column=0, sticky="nsew")
        ttk.Button(message, text="Copiar mensagem", command=self._copy_alert_message).grid(
            row=1, column=0, sticky="ew", pady=(8, 0)
        )

    def _labeled_entry(self, parent: ttk.Widget, label: str, variable: tk.StringVar, row: int) -> int:
        ttk.Label(parent, text=label).grid(row=row, column=0, columnspan=2, sticky="w", pady=(10, 4))
        ttk.Entry(parent, textvariable=variable, style="Search.TEntry").grid(
            row=row + 1, column=0, columnspan=2, sticky="ew"
        )
        return row + 2

    def _build_tree(self, parent: ttk.Widget, columns: tuple[str, ...], height: int = 12) -> ttk.Treeview:
        tree = ttk.Treeview(parent, columns=columns, show="headings", height=height)
        for column in columns:
            tree.column(column, anchor="w", width=130, stretch=True)
        return tree

    def _attach_scrollbar(self, parent: ttk.Widget, tree: ttk.Treeview) -> None:
        scrollbar = ttk.Scrollbar(parent, orient="vertical", command=tree.yview)
        tree.configure(yscrollcommand=scrollbar.set)
        scrollbar.grid(row=0, column=1, sticky="ns")

    def _set_headings(self, tree: ttk.Treeview, headings: dict[str, str]) -> None:
        for column, label in headings.items():
            tree.heading(column, text=label, anchor="w")

    def _configure_customer_tags(self, tree: ttk.Treeview) -> None:
        tree.tag_configure("score_1", background=self.COLORS["danger_soft"])
        tree.tag_configure("score_2", background=self.COLORS["warning_soft"])
        tree.tag_configure("score_3", background="#fef9c3")
        tree.tag_configure("score_4", background=self.COLORS["info_soft"])
        tree.tag_configure("score_5", background=self.COLORS["success_soft"])

    def _configure_status_tags(self, tree: ttk.Treeview) -> None:
        tree.tag_configure("status_pago", background=self.COLORS["success_soft"])
        tree.tag_configure("status_ativo", background=self.COLORS["info_soft"])
        tree.tag_configure("status_atrasado", background=self.COLORS["danger_soft"])
        tree.tag_configure("status_renegociado", background=self.COLORS["reneg_soft"])

    def _clear_search(self) -> None:
        self.search_var.set("")
        self.refresh_all()

    def _search_term(self) -> str:
        return self.search_var.get().strip().lower()

    def _matches_search(self, *parts: object) -> bool:
        term = self._search_term()
        if not term:
            return True
        haystack = " ".join(str(part or "").lower() for part in parts)
        return term in haystack

    def refresh_all(self) -> None:
        self.refresh_dashboard()
        self.refresh_customers()
        self.refresh_loans()
        self.refresh_payments()
        self.refresh_alerts()

    def refresh_dashboard(self) -> None:
        dashboard = self.service.get_dashboard()
        money_keys = {"total_emprestado", "total_a_receber", "total_recebido", "lucro_estimado"}
        for key, value in dashboard.items():
            if key in self.dashboard_vars:
                self.dashboard_vars[key].set(self._fmt_money(value) if key in money_keys else str(value))

        self.dashboard_story_var.set(
            f"Hoje vence {dashboard['vence_hoje']} cliente(s), "
            f"ha {dashboard['atrasados']} contrato(s) atrasado(s) "
            f"e o total a receber esta em {self._fmt_money(dashboard['total_a_receber'])}."
        )

        alerts = dashboard["alertas"]
        self.dashboard_schedule_tree.delete(*self.dashboard_schedule_tree.get_children())
        for loan in alerts["schedule"]:
            if not self._matches_search(loan["customer_name"], loan["customer_phone"], loan["id"]):
                continue
            tag = self.STATUS_TAGS.get(loan["status"], "")
            self.dashboard_schedule_tree.insert(
                "",
                "end",
                values=(
                    loan["category"] or loan["status"],
                    loan["customer_name"],
                    loan["due_date"],
                    self._fmt_money(float(loan["current_balance"])),
                    loan["status"],
                ),
                tags=(tag,),
            )

        lines: list[str] = []
        for label, key in (("Vence hoje", "due_today"), ("Vence amanha", "due_tomorrow"), ("Atrasados", "overdue")):
            rows = [loan for loan in alerts[key] if self._matches_search(loan["customer_name"], loan["customer_phone"])]
            if rows:
                lines.append(f"{label}:")
                for loan in rows[:6]:
                    lines.append(
                        f"- {loan['customer_name']} | {loan['due_date']} | {self._fmt_money(float(loan['current_balance']))}"
                    )
                lines.append("")
        if not lines:
            lines.append("Nenhum alerta encontrado para o filtro atual.")
        self.dashboard_alerts_text.delete("1.0", "end")
        self.dashboard_alerts_text.insert("1.0", "\n".join(lines).strip())

    def refresh_customers(self) -> None:
        customers = self.service.list_customers()
        self.customers_tree.delete(*self.customers_tree.get_children())
        visible_customer_ids: set[int] = set()
        for customer in customers:
            if not self._matches_search(
                customer["full_name"],
                customer["phone"],
                customer["document"],
                customer["address"],
            ):
                continue
            visible_customer_ids.add(int(customer["id"]))
            tag = self.SCORE_TAGS.get(int(customer["score"]), "")
            self.customers_tree.insert(
                "",
                "end",
                iid=str(customer["id"]),
                values=(
                    customer["id"],
                    customer["full_name"],
                    customer["phone"],
                    customer["score"],
                    self._fmt_money(float(customer["open_balance"])),
                    customer["active_loans"],
                    customer["delay_count"],
                ),
                tags=(tag,),
            )
        self._refresh_customer_combo()
        if self.selected_customer_id not in visible_customer_ids:
            self.selected_customer_id = None
            self._render_customer_summary(None)
        else:
            self._render_customer_summary(self.service.get_customer(self.selected_customer_id))

    def refresh_loans(self) -> None:
        loans = self.service.list_loans()
        self.loans_tree.delete(*self.loans_tree.get_children())
        visible_loan_ids: set[int] = set()
        for loan in loans:
            if not self._matches_search(
                loan["customer_name"],
                loan["customer_phone"],
                loan["status"],
                loan["id"],
            ):
                continue
            visible_loan_ids.add(int(loan["id"]))
            tag = self.STATUS_TAGS.get(loan["status"], "")
            self.loans_tree.insert(
                "",
                "end",
                iid=str(loan["id"]),
                values=(
                    loan["id"],
                    loan["customer_name"],
                    self._fmt_money(float(loan["principal_amount"])),
                    self._fmt_money(float(loan["total_amount_due"])),
                    loan["due_date"],
                    self._fmt_money(float(loan["current_balance"])),
                    loan["status"],
                ),
                tags=(tag,),
            )
        self._refresh_payment_combo()
        if self.selected_loan_id not in visible_loan_ids:
            self.selected_loan_id = None
            self.loan_detail_text.delete("1.0", "end")
        else:
            self._show_selected_loan_details()

    def refresh_payments(self) -> None:
        payments = self.service.list_payments()
        self.payments_tree.delete(*self.payments_tree.get_children())
        for payment in payments:
            if not self._matches_search(
                payment["customer_name"],
                payment["loan_id"],
                payment["payment_method"],
                payment["payment_date"],
            ):
                continue
            self.payments_tree.insert(
                "",
                "end",
                values=(
                    payment["id"],
                    payment["loan_id"],
                    payment["customer_name"],
                    self._fmt_money(float(payment["amount_paid"])),
                    payment["payment_date"],
                    payment["payment_method"],
                    self._fmt_money(float(payment["remaining_balance"])),
                ),
            )
        self._update_payment_summary()

    def refresh_alerts(self) -> None:
        alerts = self.service.get_alerts()
        self.alerts_tree.delete(*self.alerts_tree.get_children())
        visible_alert_ids: set[int] = set()
        for category in ("due_today", "due_tomorrow", "overdue"):
            for loan in alerts[category]:
                if not self._matches_search(loan["customer_name"], loan["customer_phone"], loan["id"], loan["status"]):
                    continue
                visible_alert_ids.add(int(loan["id"]))
                tag = self.STATUS_TAGS.get(loan["status"], "")
                self.alerts_tree.insert(
                    "",
                    "end",
                    iid=f"alert-{loan['id']}",
                    values=(
                        loan["category"],
                        loan["id"],
                        loan["customer_name"],
                        loan["customer_phone"],
                        loan["due_date"],
                        self._fmt_money(float(loan["current_balance"])),
                        loan["status"],
                    ),
                    tags=(tag,),
                )

        self.schedule_tree.delete(*self.schedule_tree.get_children())
        for loan in alerts["schedule"]:
            if not self._matches_search(loan["customer_name"], loan["customer_phone"], loan["id"], loan["status"]):
                continue
            tag = self.STATUS_TAGS.get(loan["status"], "")
            self.schedule_tree.insert(
                "",
                "end",
                iid=f"schedule-{loan['id']}",
                values=(
                    loan["id"],
                    loan["customer_name"],
                    loan["due_date"],
                    self._fmt_money(float(loan["current_balance"])),
                    loan["status"],
                ),
                tags=(tag,),
            )

        if self.selected_alert_loan_id not in visible_alert_ids:
            self.selected_alert_loan_id = None
        self._show_alert_message()

    def _pick_attachment(self) -> None:
        selected_path = filedialog.askopenfilename(
            title="Escolher documento ou foto",
            filetypes=[
                ("Arquivos de imagem ou PDF", "*.png *.jpg *.jpeg *.pdf"),
                ("Todos os arquivos", "*.*"),
            ],
        )
        if selected_path:
            self.customer_attachment_var.set(selected_path)

    def _save_customer(self) -> None:
        try:
            customer_id = self.service.add_customer(
                full_name=self.customer_name_var.get(),
                phone=self.customer_phone_var.get(),
                document=self.customer_document_var.get(),
                address=self.customer_address_var.get(),
                attachment_source=self.customer_attachment_var.get(),
                notes=self.customer_notes_text.get("1.0", "end").strip(),
                alternate_contact=self.customer_alt_contact_var.get(),
                score=int(self.customer_score_var.get()),
                suggested_credit_limit=float(self.customer_limit_var.get().replace(",", ".")),
            )
        except Exception as error:
            messagebox.showerror("Erro ao salvar cliente", str(error))
            return

        self.customer_name_var.set("")
        self.customer_phone_var.set("")
        self.customer_document_var.set("")
        self.customer_address_var.set("")
        self.customer_attachment_var.set("")
        self.customer_alt_contact_var.set("")
        self.customer_score_var.set("3")
        self.customer_limit_var.set("0")
        self.customer_notes_text.delete("1.0", "end")
        self.refresh_all()
        messagebox.showinfo("Cliente salvo", f"Cliente #{customer_id} cadastrado com sucesso.")

    def _on_customer_selected(self, _event: tk.Event | None = None) -> None:
        selected = self.customers_tree.selection()
        if not selected:
            self.selected_customer_id = None
            self._render_customer_summary(None)
            return
        self.selected_customer_id = int(selected[0])
        self._render_customer_summary(self.service.get_customer(self.selected_customer_id))

    def _render_customer_summary(self, customer: dict[str, object] | None) -> None:
        if customer is None:
            for variable in self.customer_summary_vars.values():
                variable.set("-")
            self.customer_detail_text.delete("1.0", "end")
            self.customer_detail_text.insert("1.0", "Selecione um cliente para ver o resumo financeiro.")
            return

        summary = customer["summary"]
        self.customer_summary_vars["score"].set(str(customer["score"]))
        self.customer_summary_vars["saldo_em_aberto"].set(self._fmt_money(float(summary["saldo_em_aberto"])))
        self.customer_summary_vars["emprestimos_ativos"].set(str(summary["emprestimos_ativos"]))
        self.customer_summary_vars["atrasos"].set(str(summary["atrasos"]))
        self.customer_summary_vars["total_emprestado"].set(self._fmt_money(float(summary["total_emprestado"])))
        self.customer_summary_vars["total_pago"].set(self._fmt_money(float(summary["total_pago"])))

        lines = [
            f"Cliente: {customer['full_name']}",
            f"Telefone: {customer['phone']}",
            f"Documento: {customer['document'] or '-'}",
            f"Endereco: {customer['address'] or '-'}",
            f"Contato alternativo: {customer['alternate_contact'] or '-'}",
            f"Emprestimos realizados: {summary['emprestimos_realizados']}",
            f"Emprestimos pagos: {summary['emprestimos_pagos']}",
            "",
            "Historico financeiro:",
        ]
        if customer["loan_history"]:
            for loan in customer["loan_history"]:
                lines.append(
                    f"#{loan['id']} | {loan['loan_date']} -> {loan['due_date']} | "
                    f"{loan['status']} | saldo {self._fmt_money(float(loan['current_balance']))}"
                )
        else:
            lines.append("Sem emprestimos cadastrados.")

        if customer["notes"]:
            lines.extend(["", "Observacoes:", str(customer["notes"])])
        if customer["attachment_path"]:
            lines.extend(["", f"Anexo salvo em: {customer['attachment_path']}"])

        self.customer_detail_text.delete("1.0", "end")
        self.customer_detail_text.insert("1.0", "\n".join(lines))

    def _refresh_customer_combo(self) -> None:
        customers = self.service.list_customers()
        values = [f"{customer['id']} - {customer['full_name']}" for customer in customers]
        self.loan_customer_combo["values"] = values
        if values and self.loan_customer_var.get() not in values:
            self.loan_customer_var.set(values[0])

    def _simulate_loan_total(self) -> None:
        try:
            total = self.service.calculate_total_amount(
                float(self.loan_principal_var.get().replace(",", ".")),
                float(self.loan_interest_rate_var.get().replace(",", ".")),
                self.loan_interest_type_var.get(),
                self.loan_date_var.get(),
                self.loan_due_date_var.get(),
            )
        except Exception as error:
            messagebox.showerror("Erro na simulacao", str(error))
            return
        self.loan_preview_var.set(f"Total estimado: {self._fmt_money(total)}")

    def _save_loan(self) -> None:
        try:
            customer_id = self._extract_id(self.loan_customer_var.get())
            loan_id = self.service.create_loan(
                customer_id=customer_id,
                principal_amount=float(self.loan_principal_var.get().replace(",", ".")),
                interest_rate=float(self.loan_interest_rate_var.get().replace(",", ".")),
                interest_type=self.loan_interest_type_var.get(),
                loan_date=self.loan_date_var.get(),
                due_date=self.loan_due_date_var.get(),
                payment_type=self.loan_payment_type_var.get(),
            )
        except Exception as error:
            messagebox.showerror("Erro ao salvar emprestimo", str(error))
            return

        self.loan_principal_var.set("0")
        self.loan_interest_rate_var.set("0")
        self.loan_interest_type_var.set(INTEREST_TYPES[0])
        self.loan_date_var.set(date.today().strftime("%Y-%m-%d"))
        self.loan_due_date_var.set((date.today() + timedelta(days=30)).strftime("%Y-%m-%d"))
        self.loan_payment_type_var.set(PAYMENT_TYPES[0])
        self.loan_preview_var.set("Total estimado: R$ 0,00")
        self.refresh_all()
        messagebox.showinfo("Emprestimo salvo", f"Emprestimo #{loan_id} cadastrado com sucesso.")

    def _on_loan_selected(self, _event: tk.Event | None = None) -> None:
        selected = self.loans_tree.selection()
        if not selected:
            self.selected_loan_id = None
            self.loan_detail_text.delete("1.0", "end")
            return
        self.selected_loan_id = int(selected[0])
        self._show_selected_loan_details()

    def _show_selected_loan_details(self) -> None:
        self.loan_detail_text.delete("1.0", "end")
        if self.selected_loan_id is None:
            return
        try:
            loan = self.service.get_loan(self.selected_loan_id)
            payments = self.service.list_payments(loan_id=self.selected_loan_id)
        except Exception:
            return

        lines = [
            f"Cliente: {loan['customer_name']}",
            f"Telefone: {loan['customer_phone']}",
            f"Emprestimo #{loan['id']}",
            f"Principal: {self._fmt_money(float(loan['principal_amount']))}",
            f"Total contratado: {self._fmt_money(float(loan['total_amount_due']))}",
            f"Juros: {loan['interest_rate']}% ({loan['interest_type']})",
            f"Periodo: {loan['loan_date']} ate {loan['due_date']}",
            f"Pagamento: {loan['payment_type']}",
            f"Status: {loan['status']}",
            f"Saldo base: {self._fmt_money(float(loan['base_balance']))}",
            f"Dias em atraso: {loan['days_overdue']}",
            f"Multa atual: {self._fmt_money(float(loan['late_fee']))}",
            f"Juros de mora: {self._fmt_money(float(loan['mora_interest']))}",
            f"Saldo atual: {self._fmt_money(float(loan['current_balance']))}",
            "",
            "Pagamentos:",
        ]
        if payments:
            for payment in payments:
                lines.append(
                    f"{payment['payment_date']} | {payment['payment_method']} | "
                    f"{self._fmt_money(float(payment['amount_paid']))} | saldo {self._fmt_money(float(payment['remaining_balance']))}"
                )
        else:
            lines.append("Nenhum pagamento registrado.")
        self.loan_detail_text.insert("1.0", "\n".join(lines))

    def _open_renew_dialog(self) -> None:
        if self.selected_loan_id is None:
            messagebox.showwarning("Selecione um emprestimo", "Escolha um emprestimo na lista.")
            return

        loan = self.service.get_loan(self.selected_loan_id)
        dialog = tk.Toplevel(self)
        dialog.title(f"Renovar divida #{loan['id']}")
        dialog.configure(bg=self.COLORS["bg"])
        dialog.transient(self)
        dialog.grab_set()

        content = ttk.Frame(dialog, style="App.TFrame", padding=16)
        content.pack(fill="both", expand=True)
        content.columnconfigure(0, weight=1)
        content.columnconfigure(1, weight=1)

        due_var = tk.StringVar(value=(date.today() + timedelta(days=30)).strftime("%Y-%m-%d"))
        rate_var = tk.StringVar(value=str(loan["interest_rate"]))
        interest_type_var = tk.StringVar(value=loan["interest_type"])
        payment_type_var = tk.StringVar(value=loan["payment_type"])

        ttk.Label(content, text=f"Saldo atual a renovar: {self._fmt_money(float(loan['current_balance']))}").grid(
            row=0, column=0, columnspan=2, sticky="w", pady=(0, 8)
        )
        row = 1
        row = self._labeled_entry(content, "Novo vencimento", due_var, row)
        row = self._labeled_entry(content, "Nova taxa (%)", rate_var, row)
        ttk.Label(content, text="Tipo de juros").grid(row=row, column=0, columnspan=2, sticky="w", pady=(10, 4))
        ttk.Combobox(content, textvariable=interest_type_var, values=INTEREST_TYPES, state="readonly").grid(
            row=row + 1, column=0, columnspan=2, sticky="ew"
        )
        row += 2
        ttk.Label(content, text="Pagamento").grid(row=row, column=0, columnspan=2, sticky="w", pady=(10, 4))
        ttk.Combobox(content, textvariable=payment_type_var, values=PAYMENT_TYPES, state="readonly").grid(
            row=row + 1, column=0, columnspan=2, sticky="ew"
        )
        row += 2

        def submit() -> None:
            try:
                new_loan_id = self.service.renew_loan(
                    loan_id=self.selected_loan_id,
                    new_due_date=due_var.get(),
                    new_interest_rate=float(rate_var.get().replace(",", ".")),
                    new_interest_type=interest_type_var.get(),
                    payment_type=payment_type_var.get(),
                )
            except Exception as error:
                messagebox.showerror("Erro ao renovar", str(error), parent=dialog)
                return
            dialog.destroy()
            self.refresh_all()
            messagebox.showinfo(
                "Divida renovada",
                f"Novo contrato #{new_loan_id} criado a partir do saldo pendente.",
            )

        ttk.Button(content, text="Renovar divida", command=submit, style="Accent.TButton").grid(
            row=row, column=0, columnspan=2, sticky="ew", pady=(12, 0)
        )

    def _mark_renegotiated(self) -> None:
        if self.selected_loan_id is None:
            messagebox.showwarning("Selecione um emprestimo", "Escolha um emprestimo na lista.")
            return
        try:
            self.service.mark_loan_renegotiated(self.selected_loan_id)
        except Exception as error:
            messagebox.showerror("Erro ao renegociar", str(error))
            return
        self.refresh_all()
        messagebox.showinfo("Emprestimo atualizado", "Emprestimo marcado como renegociado.")

    def _generate_receipt_from_loan(self) -> None:
        if self.selected_loan_id is None:
            messagebox.showwarning("Selecione um emprestimo", "Escolha um emprestimo na lista.")
            return
        self._generate_receipt(self.selected_loan_id)

    def _open_whatsapp_from_loan(self) -> None:
        if self.selected_loan_id is None:
            messagebox.showwarning("Selecione um emprestimo", "Escolha um emprestimo na lista.")
            return
        try:
            self.service.open_whatsapp_message(self.selected_loan_id)
        except Exception as error:
            messagebox.showerror("Erro ao abrir WhatsApp", str(error))

    def _copy_loan_message(self) -> None:
        if self.selected_loan_id is None:
            messagebox.showwarning("Selecione um emprestimo", "Escolha um emprestimo na lista.")
            return
        try:
            message = self.service.generate_collection_message(self.selected_loan_id)
        except Exception as error:
            messagebox.showerror("Erro ao gerar mensagem", str(error))
            return
        self.clipboard_clear()
        self.clipboard_append(message)
        messagebox.showinfo("Mensagem copiada", "A mensagem de cobranca foi copiada.")

    def _refresh_payment_combo(self) -> None:
        loans = self.service.list_loans(include_paid=False)
        values = [
            f"{loan['id']} - {loan['customer_name']} - saldo {self._fmt_money(float(loan['current_balance']))}"
            for loan in loans
        ]
        self.payment_loan_combo["values"] = values
        if values and self.payment_loan_var.get() not in values:
            self.payment_loan_var.set(values[0])
        elif not values:
            self.payment_loan_var.set("")

    def _update_payment_summary(self, _event: tk.Event | None = None) -> None:
        current = self.payment_loan_var.get()
        if not current:
            self.payment_summary_var.set("Selecione um emprestimo em aberto.")
            return
        try:
            loan_id = self._extract_id(current)
            loan = self.service.get_loan(loan_id)
        except Exception:
            self.payment_summary_var.set("Selecione um emprestimo em aberto.")
            return

        self.payment_summary_var.set(
            f"{loan['customer_name']} | vencimento {loan['due_date']} | "
            f"saldo {self._fmt_money(float(loan['current_balance']))} | "
            f"multa {self._fmt_money(float(loan['late_fee']))} | "
            f"mora {self._fmt_money(float(loan['mora_interest']))}"
        )

    def _save_payment(self) -> None:
        try:
            loan_id = self._extract_id(self.payment_loan_var.get())
            payment_id = self.service.add_payment(
                loan_id=loan_id,
                amount_paid=float(self.payment_amount_var.get().replace(",", ".")),
                payment_date=self.payment_date_var.get(),
                payment_method=self.payment_method_var.get(),
            )
        except Exception as error:
            messagebox.showerror("Erro ao salvar pagamento", str(error))
            return

        self.payment_amount_var.set("0")
        self.payment_date_var.set(date.today().strftime("%Y-%m-%d"))
        self.payment_method_var.set(PAYMENT_METHODS[0])
        self.refresh_all()
        messagebox.showinfo("Pagamento salvo", f"Pagamento #{payment_id} registrado com sucesso.")

    def _on_alert_selected(self, _event: tk.Event | None = None) -> None:
        selected = self.alerts_tree.selection()
        if not selected:
            self.selected_alert_loan_id = None
            self._show_alert_message()
            return
        values = self.alerts_tree.item(selected[0], "values")
        self.selected_alert_loan_id = int(values[1])
        self._show_alert_message()

    def _show_alert_message(self) -> None:
        self.alert_message_text.delete("1.0", "end")
        if self.selected_alert_loan_id is None:
            self.alert_message_text.insert("1.0", "Selecione um emprestimo na fila para gerar a mensagem.")
            return
        try:
            message = self.service.generate_collection_message(self.selected_alert_loan_id)
        except Exception:
            self.alert_message_text.insert("1.0", "Nao foi possivel gerar a mensagem.")
            return
        self.alert_message_text.insert("1.0", message)

    def _export_overdue(self) -> None:
        try:
            exported_path = self.service.export_overdue_loans_csv()
        except Exception as error:
            messagebox.showerror("Erro na exportacao", str(error))
            return
        messagebox.showinfo("Exportacao concluida", f"Arquivo salvo em:\n{exported_path}")

    def _copy_alert_message(self) -> None:
        content = self.alert_message_text.get("1.0", "end").strip()
        if not content:
            messagebox.showwarning("Sem mensagem", "Selecione um alerta para gerar a mensagem.")
            return
        self.clipboard_clear()
        self.clipboard_append(content)
        messagebox.showinfo("Mensagem copiada", "A mensagem foi copiada.")

    def _open_whatsapp_from_alert(self) -> None:
        if self.selected_alert_loan_id is None:
            messagebox.showwarning("Selecione um alerta", "Escolha um emprestimo na lista de alertas.")
            return
        try:
            self.service.open_whatsapp_message(self.selected_alert_loan_id)
        except Exception as error:
            messagebox.showerror("Erro ao abrir WhatsApp", str(error))

    def _generate_receipt_from_alert(self) -> None:
        if self.selected_alert_loan_id is None:
            messagebox.showwarning("Selecione um alerta", "Escolha um emprestimo na lista de alertas.")
            return
        self._generate_receipt(self.selected_alert_loan_id)

    def _generate_receipt(self, loan_id: int) -> None:
        try:
            receipt_path = self.service.generate_debt_receipt(loan_id)
        except Exception as error:
            messagebox.showerror("Erro ao gerar comprovante", str(error))
            return
        messagebox.showinfo("Comprovante gerado", f"Arquivo salvo em:\n{receipt_path}")

    @staticmethod
    def _extract_id(raw_value: str) -> int:
        if not raw_value.strip():
            raise ValueError("Selecione um registro valido.")
        return int(raw_value.split(" - ", maxsplit=1)[0].strip())

    @staticmethod
    def _fmt_money(value: float) -> str:
        formatted = f"{value:,.2f}"
        return f"R$ {formatted.replace(',', 'X').replace('.', ',').replace('X', '.')}"


def launch() -> None:
    app = CobrancaApp()
    app.mainloop()
