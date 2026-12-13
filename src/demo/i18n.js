/**
 * Traducción de la demo (español → inglés / portugués) para el «armazón»: menú,
 * barra superior, barra lateral, cabeceras y galería. Los componentes de SAMI ya
 * traen sus propios textos en es, en y pt (src/utils/i18n.ts); esto cubre los
 * textos escritos en las páginas de ejemplo. Lo que no está aquí se queda en español.
 * Generado a partir de las cadenas de la demo; añade filas a DICT para ampliarlo.
 */

import { GALLERY_DICT } from './i18n-gallery.js';
import { DOCS_DICT } from './i18n-docs.js';

/** [español, inglés, portugués] */
const DICT = [
  ["Paneles", "Dashboards", "Painéis"],
  ["Mi día", "My day", "Meu dia"],
  ["Calendario", "Calendar", "Calendário"],
  ["Tareas", "Tasks", "Tarefas"],
  ["Productividad", "Productivity", "Produtividade"],
  ["Clientes", "Customers", "Clientes"],
  ["Sitio y blog", "Website and blog", "Site e blog"],
  ["Resumen de la tienda", "Store overview", "Resumo da loja"],
  ["Catálogo", "Catalog", "Catálogo"],
  ["Pedidos", "Orders", "Pedidos"],
  ["Promociones", "Promotions", "Promoções"],
  ["Reseñas", "Reviews", "Avaliações"],
  ["Flujo de compra", "Checkout flow", "Fluxo de compra"],
  ["Vitrina online", "Online storefront", "Vitrine online"],
  ["Facturación", "Billing", "Faturamento"],
  ["Boletas y facturas", "Receipts and invoices", "Recibos e faturas"],
  ["Pagos", "Payments", "Pagamentos"],
  ["Finanzas", "Finance", "Finanças"],
  ["Reservas", "Bookings", "Reservas"],
  ["Inventario y compras", "Inventory and purchasing", "Estoque e compras"],
  ["Sedes y reparto", "Locations and delivery", "Unidades e entregas"],
  ["Proyectos", "Projects", "Projetos"],
  ["Aprobaciones", "Approvals", "Aprovações"],
  ["Equipo", "Team", "Equipe"],
  ["Tiempo y pagos", "Time and pay", "Tempo e pagamentos"],
  ["Selección", "Recruiting", "Recrutamento"],
  ["Mensajes", "Messages", "Mensagens"],
  ["Conversaciones", "Conversations", "Conversas"],
  ["Anuncios", "Announcements", "Anúncios"],
  ["Notificaciones", "Notifications", "Notificações"],
  ["Mesa de ayuda", "Help desk", "Central de suporte"],
  ["Tickets", "Tickets", "Chamados"],
  ["Lista de tickets", "Ticket list", "Lista de chamados"],
  ["Respuestas guardadas", "Saved replies", "Respostas salvas"],
  ["Base de conocimiento", "Knowledge base", "Base de conhecimento"],
  ["Centro de ayuda", "Help center", "Central de ajuda"],
  ["Análisis", "Analytics", "Análise"],
  ["Uso del producto", "Product usage", "Uso do produto"],
  ["Asistentes", "Assistants", "Assistentes"],
  ["Automatización", "Automation", "Automação"],
  ["Crear con IA", "Create with AI", "Criar com IA"],
  ["Biblioteca", "Library", "Biblioteca"],
  ["Administración de IA", "AI administration", "Administração de IA"],
  ["Pizarra", "Whiteboard", "Quadro"],
  ["Convertidor de archivos", "File converter", "Conversor de arquivos"],
  ["Multimedia", "Media", "Multimídia"],
  ["Exportar y documentos", "Export and documents", "Exportação e documentos"],
  ["Norte Viajes", "Norte Travel", "Norte Viagens"],
  ["Comida a domicilio", "Food delivery", "Delivery de comida"],
  ["Cupones y ofertas", "Coupons and deals", "Cupons e ofertas"],
  ["Inmuebles", "Real estate", "Imóveis"],
  ["Cambio de moneda", "Currency exchange", "Câmbio"],
  ["Cursos", "Courses", "Cursos"],
  ["Entradas", "Tickets", "Ingressos"],
  ["Video", "Video", "Vídeo"],
  ["Atención", "Care", "Atendimento"],
  ["Historia clínica", "Medical record", "Prontuário"],
  ["Centros", "Centers", "Centros"],
  ["Accesos", "Access", "Acessos"],
  ["Sistema", "System", "Sistema"],
  ["Seguridad", "Security", "Segurança"],
  ["Ajustes", "Settings", "Configurações"],
  ["Sitio de marca", "Brand website", "Site da marca"],
  ["Acceso", "Sign in", "Acesso"],
  ["Páginas generales", "General pages", "Páginas gerais"],
  ["Estados", "States", "Estados"],
  ["Interfaz", "Interface", "Interface"],
  ["Formularios", "Forms", "Formulários"],
  ["Tablas", "Tables", "Tabelas"],
  ["Gráficos", "Charts", "Gráficos"],
  ["Organizar página", "Arrange page", "Organizar página"],
  ["Alertas y recorridos", "Alerts and tours", "Alertas e tours"],
  ["Iconos", "Icons", "Ícones"],
  ["Funciones", "Features", "Funcionalidades"],
  ["Galería de componentes", "Component gallery", "Galeria de componentes"],
  ["General", "General", "Geral"],
  ["Comercial", "Sales", "Comercial"],
  ["Tienda y ventas", "Store and sales", "Loja e vendas"],
  ["Facturación y pagos", "Billing and payments", "Faturamento e pagamentos"],
  ["Operación", "Operations", "Operação"],
  ["Personas", "People", "Pessoas"],
  ["Comunicación", "Communication", "Comunicação"],
  ["Soporte", "Support", "Suporte"],
  ["Analítica", "Analytics", "Análise de dados"],
  ["Inteligencia artificial", "Artificial intelligence", "Inteligência artificial"],
  ["Herramientas y documentos", "Tools and documents", "Ferramentas e documentos"],
  ["Viajes y reservas", "Travel and bookings", "Viagens e reservas"],
  ["Comercio y servicios", "Commerce and services", "Comércio e serviços"],
  ["Aprendizaje y entretenimiento", "Learning and entertainment", "Aprendizagem e entretenimento"],
  ["Salud", "Health", "Saúde"],
  ["Accesos y sistema", "Access and system", "Acessos e sistema"],
  ["Pantallas", "Screens", "Telas"],
  ["Componentes", "Components", "Componentes"],
  ["Ventas", "Sales", "Vendas"],
  ["Inteligencia de negocio", "Business intelligence", "Inteligência de negócios"],
  ["Tiempo real", "Real time", "Tempo real"],
  ["IA", "AI", "IA"],
  ["Médico", "Medical", "Médico"],
  ["Inversiones", "Investments", "Investimentos"],
  ["Viajes", "Travel", "Viagens"],
  ["Archivos", "Files", "Arquivos"],
  ["Notas", "Notes", "Notas"],
  ["Marcadores", "Bookmarks", "Favoritos"],
  ["Biblioteca de medios", "Media library", "Biblioteca de mídia"],
  ["Resumen de clientes", "Customer overview", "Resumo de clientes"],
  ["Ficha 360°", "360° profile", "Ficha 360°"],
  ["Redes sociales", "Social media", "Redes sociais"],
  ["Planificador", "Planner", "Planejador"],
  ["Editor de publicación", "Post editor", "Editor de publicação"],
  ["Editor de páginas", "Page editor", "Editor de páginas"],
  ["Menús", "Menus", "Menus"],
  ["Productos", "Products", "Produtos"],
  ["Editar producto", "Edit product", "Editar produto"],
  ["Lista de precios", "Price list", "Lista de preços"],
  ["Inventario", "Inventory", "Estoque"],
  ["Tablero de pedidos", "Order board", "Quadro de pedidos"],
  ["Ajustes de envío", "Shipping settings", "Configurações de envio"],
  ["Resumen de facturas", "Invoice overview", "Resumo de faturas"],
  ["Nueva factura", "New invoice", "Nova fatura"],
  ["Resumen de suscripciones", "Subscription overview", "Resumo de assinaturas"],
  ["Comprobantes", "Tax documents", "Comprovantes"],
  ["Emitir boleta o factura", "Issue receipt or invoice", "Emitir recibo ou fatura"],
  ["Boleta de venta", "Sales receipt", "Recibo de venda"],
  ["Factura electrónica", "Electronic invoice", "Fatura eletrônica"],
  ["Pasarela de pagos", "Payment gateway", "Gateway de pagamento"],
  ["Formulario de pago", "Payment form", "Formulário de pagamento"],
  ["Tarjetas", "Cards", "Cartões"],
  ["Métodos de pago", "Payment methods", "Métodos de pagamento"],
  ["Impuestos", "Taxes", "Impostos"],
  ["Resumen contable", "Accounting overview", "Resumo contábil"],
  ["Conciliación", "Reconciliation", "Conciliação"],
  ["Declaraciones", "Tax returns", "Declarações"],
  ["Informes financieros", "Financial reports", "Relatórios financeiros"],
  ["Página de reserva", "Booking page", "Página de reserva"],
  ["Tablero", "Board", "Quadro"],
  ["Bandeja de aprobaciones", "Approvals inbox", "Caixa de aprovações"],
  ["Panel de personas", "People dashboard", "Painel de pessoas"],
  ["Desempeño", "Performance", "Desempenho"],
  ["Turnos", "Shifts", "Turnos"],
  ["Proceso de selección", "Hiring pipeline", "Processo seletivo"],
  ["Chat del equipo", "Team chat", "Chat da equipe"],
  ["Correo", "Email", "E-mail"],
  ["Videollamada", "Video call", "Videochamada"],
  ["Llamada de voz", "Voice call", "Chamada de voz"],
  ["Informes", "Reports", "Relatórios"],
  ["Detalle de informe", "Report detail", "Detalhe do relatório"],
  ["Constructor de informes", "Report builder", "Construtor de relatórios"],
  ["Ingresos", "Revenue", "Receita"],
  ["Embudo", "Funnel", "Funil"],
  ["Panel de IA", "AI dashboard", "Painel de IA"],
  ["Asistente", "Assistant", "Assistente"],
  ["Constructor de agentes", "Agent builder", "Construtor de agentes"],
  ["Espacio del equipo", "Team space", "Espaço da equipe"],
  ["Constructor de flujos", "Flow builder", "Construtor de fluxos"],
  ["Modo revisión", "Review mode", "Modo revisão"],
  ["Generar imagen", "Generate image", "Gerar imagem"],
  ["Generar vídeo", "Generate video", "Gerar vídeo"],
  ["Voz", "Voice", "Voz"],
  ["Redactor", "Writer", "Redator"],
  ["Uso y créditos", "Usage and credits", "Uso e créditos"],
  ["Ajustes de IA", "AI settings", "Configurações de IA"],
  ["Sliders y carruseles", "Sliders and carousels", "Sliders e carrosséis"],
  ["Música", "Music", "Música"],
  ["Vídeo", "Video", "Vídeo"],
  ["Imágenes de producto", "Product images", "Imagens de produto"],
  ["Centro de exportación", "Export center", "Central de exportação"],
  ["Hoja de cálculo (Excel)", "Spreadsheet (Excel)", "Planilha (Excel)"],
  ["Documento (Word)", "Document (Word)", "Documento (Word)"],
  ["Informe PDF", "PDF report", "Relatório PDF"],
  ["Inicio y buscador", "Home and search", "Início e busca"],
  ["Resultados y filtros", "Results and filters", "Resultados e filtros"],
  ["Ficha y reserva", "Listing and booking", "Ficha e reserva"],
  ["Mi viaje y pagos", "My trip and payments", "Minha viagem e pagamentos"],
  ["Restaurantes", "Restaurants", "Restaurantes"],
  ["Carta y carrito", "Menu and cart", "Cardápio e carrinho"],
  ["Seguimiento del pedido", "Order tracking", "Acompanhamento do pedido"],
  ["Búsqueda", "Search", "Busca"],
  ["Ficha y simulador", "Listing and calculator", "Ficha e simulador"],
  ["Catálogo y planes", "Catalog and plans", "Catálogo e planos"],
  ["Ficha del curso", "Course page", "Página do curso"],
  ["Clase y cuestionario", "Lesson and quiz", "Aula e questionário"],
  ["Eventos", "Events", "Eventos"],
  ["Compra y asientos", "Purchase and seats", "Compra e assentos"],
  ["Mis entradas", "My tickets", "Meus ingressos"],
  ["Panel médico", "Medical dashboard", "Painel médico"],
  ["Recepción", "Reception", "Recepção"],
  ["Flujo de pacientes", "Patient flow", "Fluxo de pacientes"],
  ["Urgencias", "Emergency", "Emergência"],
  ["Telemedicina", "Telemedicine", "Telemedicina"],
  ["Agenda del profesional", "Practitioner schedule", "Agenda do profissional"],
  ["Salas y camas", "Rooms and beds", "Salas e leitos"],
  ["Matriz de permisos", "Permission matrix", "Matriz de permissões"],
  ["Equipo y accesos", "Team and access", "Equipe e acessos"],
  ["Estado del sistema", "System status", "Status do sistema"],
  ["Precios", "Pricing", "Preços"],
  ["Resultados de búsqueda", "Search results", "Resultados da busca"],
  ["Historial", "History", "Histórico"],
  ["Mi perfil", "My profile", "Meu perfil"],
  ["Suscripción", "Subscription", "Assinatura"],
  ["Privacidad", "Privacy", "Privacidade"],
  ["Términos", "Terms", "Termos"],
  ["Próximamente", "Coming soon", "Em breve"],
  ["Próximamente (avance)", "Coming soon (preview)", "Em breve (prévia)"],
  ["Mantenimiento", "Maintenance", "Manutenção"],
  ["Error 404", "Error 404", "Erro 404"],
  ["Error 500", "Error 500", "Erro 500"],
  ["Leads por fuente", "Leads by source", "Leads por origem"],
  ["Nuevos por semana", "New per week", "Novos por semana"],
  ["Tratos", "Deals", "Negócios"],
  ["Importe por etapa", "Amount by stage", "Valor por etapa"],
  ["Cotizaciones", "Quotes", "Orçamentos"],
  ["Conceptos", "Line items", "Itens"],
  ["Actividades", "Activities", "Atividades"],
  ["Pruebas gratuitas", "Free trials", "Testes gratuitos"],
  ["Empresas", "Companies", "Empresas"],
  ["Personas de contacto", "Contacts", "Contatos"],
  ["Segmentos", "Segments", "Segmentos"],
  ["Compradores", "Buyers", "Compradores"],
  ["Opiniones", "Reviews", "Opiniões"],
  ["Planes de suscripción", "Subscription plans", "Planos de assinatura"],
  ["Categorías", "Categories", "Categorias"],
  ["Marcas", "Brands", "Marcas"],
  ["Artículos", "Items", "Artigos"],
  ["Pedido recibido", "Order received", "Pedido recebido"],
  ["Pago confirmado", "Payment confirmed", "Pagamento confirmado"],
  ["Preparado en almacén", "Packed in warehouse", "Preparado no armazém"],
  ["Suscripciones", "Subscriptions", "Assinaturas"],
  ["Facturas", "Invoices", "Faturas"],
  ["Recibos", "Receipts", "Recibos"],
  ["Reembolsos", "Refunds", "Reembolsos"],
  ["Devoluciones", "Returns", "Devoluções"],
  ["Carritos abandonados", "Abandoned carts", "Carrinhos abandonados"],
  ["Artículos en el carrito", "Items in cart", "Itens no carrinho"],
  ["Envíos", "Shipments", "Envios"],
  ["Etiqueta creada", "Label created", "Etiqueta criada"],
  ["Recogido en almacén", "Picked up at warehouse", "Coletado no armazém"],
  ["En tránsito", "In transit", "Em trânsito"],
  ["Incidencia", "Issue", "Ocorrência"],
  ["Liquidaciones", "Payouts", "Liquidações"],
  ["Servicios", "Services", "Serviços"],
  ["Órdenes de compra", "Purchase orders", "Ordens de compra"],
  ["Transferencias de stock", "Stock transfers", "Transferências de estoque"],
  ["Proveedores", "Suppliers", "Fornecedores"],
  ["Libro diario", "Journal", "Livro diário"],
  ["Partidas", "Entries", "Lançamentos"],
  ["Gastos", "Expenses", "Despesas"],
  ["Gasto por categoría", "Spend by category", "Despesa por categoria"],
  ["Ingresos por mes", "Revenue by month", "Receita por mês"],
  ["Movimientos bancarios", "Bank transactions", "Movimentações bancárias"],
  ["Presupuestos", "Budgets", "Orçamentos anuais"],
  ["Pacientes", "Patients", "Pacientes"],
  ["Notas de consulta", "Visit notes", "Notas de consulta"],
  ["Citas", "Appointments", "Consultas"],
  ["Recetas", "Prescriptions", "Receitas médicas"],
  ["Indicaciones", "Orders", "Indicações"],
  ["Laboratorio", "Laboratory", "Laboratório"],
  ["Resultados", "Results", "Resultados"],
  ["Imágenes", "Imaging", "Imagens"],
  ["Derivaciones", "Referrals", "Encaminhamentos"],
  ["Profesionales", "Practitioners", "Profissionais"],
  ["Tipos de consulta", "Visit types", "Tipos de consulta"],
  ["Empleados", "Employees", "Funcionários"],
  ["Ausencias", "Time off", "Ausências"],
  ["Días por tipo", "Days by type", "Dias por tipo"],
  ["Partes de horas", "Timesheets", "Folhas de horas"],
  ["Horas por día", "Hours per day", "Horas por dia"],
  ["Planilla", "Payroll", "Folha de pagamento"],
  ["Candidatos", "Candidates", "Candidatos"],
  ["Puestos", "Positions", "Vagas"],
  ["Equipos", "Teams", "Equipes"],
  ["Reuniones", "Meetings", "Reuniões"],
  ["Solicitudes de aprobación", "Approval requests", "Solicitações de aprovação"],
  ["Solicitudes de acceso", "Access requests", "Solicitações de acesso"],
  ["Actividad de accesos", "Access activity", "Atividade de acessos"],
  ["Invitaciones", "Invitations", "Convites"],
  ["Roles", "Roles", "Funções"],
  ["Inicios de sesión", "Sign-ins", "Inícios de sessão"],
  ["Usuarios", "Users", "Usuários"],
  ["Auditoría", "Audit", "Auditoria"],
  ["Tareas en segundo plano", "Background jobs", "Tarefas em segundo plano"],
  ["Copias de seguridad", "Backups", "Backups"],
  ["Conexiones", "Connections", "Conexões"],
  ["Registro de eventos", "Event log", "Registro de eventos"],
  ["Errores", "Errors", "Erros"],
  ["Ventanas de mantenimiento", "Maintenance windows", "Janelas de manutenção"],
  ["Actividad de agentes", "Agent activity", "Atividade dos agentes"],
  ["Recibió la tarea", "Received the task", "Recebeu a tarefa"],
  ["Buscó en la base de conocimiento", "Searched the knowledge base", "Pesquisou na base de conhecimento"],
  ["Usó la herramienta «Consultar pedido»", "Used the “Look up order” tool", "Usou a ferramenta «Consultar pedido»"],
  ["Redactó la respuesta", "Drafted the reply", "Redigiu a resposta"],
  ["Cola de generación", "Generation queue", "Fila de geração"],
  ["Agentes", "Agents", "Agentes"],
  ["Cola de revisión", "Review queue", "Fila de revisão"],
  ["Flujos", "Flows", "Fluxos"],
  ["La IA lee y clasifica", "AI reads and classifies", "A IA lê e classifica"],
  ["Si es urgente → avisar a Soporte", "If urgent → notify Support", "Se for urgente → avisar o Suporte"],
  ["Enviar respuesta o crear tarea", "Send reply or create task", "Enviar resposta ou criar tarefa"],
  ["Llamadas de recepción", "Reception calls", "Chamadas da recepção"],
  ["Biblioteca de prompts", "Prompt library", "Biblioteca de prompts"],
  ["Modelos", "Models", "Modelos"],
  ["Registro de peticiones", "Request log", "Registro de solicitações"],
  ["Fuentes de conocimiento", "Knowledge sources", "Fontes de conhecimento"],
  ["Publicaciones", "Posts", "Publicações"],
  ["Boletines", "Newsletters", "Boletins"],
  ["Artículos del blog", "Blog posts", "Artigos do blog"],
  ["Categorías del blog", "Blog categories", "Categorias do blog"],
  ["Comentarios", "Comments", "Comentários"],
  ["Páginas web", "Web pages", "Páginas web"],
  ["Campañas", "Campaigns", "Campanhas"],
  ["Barra lateral", "Sidebar", "Barra lateral"],
  ["Norte Labs · Plan Growth", "Norte Labs · Growth plan", "Norte Labs · Plano Growth"],
  ["Ayuda y recursos", "Help and resources", "Ajuda e recursos"],
  ["Guías, atajos y estado", "Guides, shortcuts and status", "Guias, atalhos e status"],
  ["Navegación principal", "Main navigation", "Navegação principal"],
  ["Créditos de análisis", "Analysis credits", "Créditos de análise"],
  ["Se renuevan el 1 de enero", "Renew on January 1", "Renovam em 1º de janeiro"],
  ["Usados", "Used", "Usados"],
  ["6.800 de 10.000", "6,800 of 10,000", "6.800 de 10.000"],
  ["Ampliar el plan", "Upgrade plan", "Ampliar o plano"],
  ["Mensajes, 2 sin leer", "Messages, 2 unread", "Mensagens, 2 não lidas"],
  ["¿Podemos mover la revisión trimestral al jueves por la tarde?", "Can we move the quarterly review to Thursday afternoon?", "Podemos mudar a revisão trimestral para quinta à tarde?"],
  ["hace 8 minutos", "8 minutes ago", "há 8 minutos"],
  ["Te dejé comentarios en el informe de churn por región.", "I left comments on the churn by region report.", "Deixei comentários no relatório de churn por região."],
  ["hace 1 hora", "1 hour ago", "há 1 hora"],
  ["Listo, ya actualicé los objetivos de MRR para 2027.", "Done, I updated the 2027 MRR targets.", "Pronto, já atualizei as metas de MRR para 2027."],
  ["ayer", "yesterday", "ontem"],
  ["Notificaciones, 3 nuevas", "Notifications, 3 new", "Notificações, 3 novas"],
  ["El informe «Ingresos recurrentes mensuales» se envió a 6 personas.", "The “Monthly recurring revenue” report was sent to 6 people.", "O relatório «Receita recorrente mensal» foi enviado a 6 pessoas."],
  ["ahora mismo", "just now", "agora mesmo"],
  ["El pago de Altiplano Foods fue rechazado. Se reintentará mañana a las 9:00.", "Altiplano Foods’ payment was declined. It will be retried tomorrow at 9:00.", "O pagamento da Altiplano Foods foi recusado. Será tentado de novo amanhã às 9:00."],
  ["hace 25 minutos", "25 minutes ago", "há 25 minutos"],
  ["Rumbo Logística pasó de 40 a 55 licencias.", "Rumbo Logística went from 40 to 55 seats.", "Rumbo Logística passou de 40 para 55 licenças."],
  ["hace 2 horas", "2 hours ago", "há 2 horas"],
  ["Mateo Quispe compartió «Churn de clientes» contigo.", "Mateo Quispe shared “Customer churn” with you.", "Mateo Quispe compartilhou «Churn de clientes» com você."],
  ["ayer, 16:10", "yesterday, 16:10", "ontem, 16:10"],
  ["Menú de la cuenta", "Account menu", "Menu da conta"],
  ["Directora de Finanzas", "Finance Director", "Diretora de Finanças"],
  ["Vistas guardadas del negocio de suscripciones, listas para abrir, compartir o enviar con programación. Cada vista previa sigue el rango y los filtros de abajo.", "Saved views of the subscription business, ready to open, share or send on a schedule. Each preview follows the range and filters below.", "Visões salvas do negócio de assinaturas, prontas para abrir, compartilhar ou enviar com agendamento. Cada prévia segue o período e os filtros abaixo."],
  ["Resumen de informes", "Reports summary", "Resumo dos relatórios"],
  ["Rango de fechas y filtros", "Date range and filters", "Período e filtros"],
  ["Rango de fechas", "Date range", "Período"],
  ["Comparar con", "Compare with", "Comparar com"],
  ["Plan", "Plan", "Plano"],
  ["Todos", "All", "Todos"],
  ["Región", "Region", "Região"],
  ["Todas", "All", "Todas"],
  ["Segmento", "Segment", "Segmento"],
  ["Desde", "From", "De"],
  ["Hasta", "To", "Até"],
  ["Clientes activos", "Active customers", "Clientes ativos"],
  ["Churn mensual", "Monthly churn", "Churn mensal"],
  ["Ingreso medio por cuenta", "Average revenue per account", "Receita média por conta"],
  ["Ingresos recurrentes por mes", "Recurring revenue per month", "Receita recorrente por mês"],
  ["MRR por plan", "MRR by plan", "MRR por plano"],
  ["Altas y bajas de clientes por mes", "Customer sign-ups and cancellations per month", "Entradas e saídas de clientes por mês"],
  ["Nuevo MRR por origen", "New MRR by source", "Novo MRR por origem"],
  ["Buscar un informe", "Search a report", "Pesquisar um relatório"],
  ["Mostrar", "Show", "Mostrar"],
  ["Ordenar", "Sort", "Ordenar"],
  ["Vista", "View", "Visualização"],
  ["Buscar cuenta, responsable o plan", "Search account, owner or plan", "Pesquisar conta, responsável ou plano"],
  ["Nuevo informe", "New report", "Novo relatório"],
  ["Elige una métrica, cómo dividirla y cómo dibujarla. La vista previa se actualiza mientras editas.", "Choose a metric, how to split it and how to draw it. The preview updates while you edit.", "Escolha uma métrica, como dividi-la e como desenhá-la. A prévia é atualizada enquanto você edita."],
  ["Nombre", "Name", "Nome"],
  ["Por ejemplo: MRR de clientes Enterprise", "For example: Enterprise customers MRR", "Por exemplo: MRR de clientes Enterprise"],
  ["Así aparecerá en tus informes y en los envíos.", "This is how it will appear in your reports and emails.", "É assim que aparecerá nos seus relatórios e envios."],
  ["Métrica", "Metric", "Métrica"],
  ["Dividir por", "Split by", "Dividir por"],
  ["Tipo de gráfico", "Chart type", "Tipo de gráfico"],
  ["Vista previa del informe", "Report preview", "Prévia do relatório"],
  ["Guardar en mis informes", "Save to my reports", "Salvar nos meus relatórios"],
  ["Programar envío", "Schedule delivery", "Agendar envio"],
  ["Envía este informe por correo de forma periódica.", "Email this report on a regular schedule.", "Envie este relatório por e-mail periodicamente."],
  ["Frecuencia", "Frequency", "Frequência"],
  ["Día", "Day", "Dia"],
  ["Hora", "Time", "Horário"],
  ["Enviar a", "Send to", "Enviar para"],
  ["nombre@empresa.com", "name@company.com", "nome@empresa.com"],
  ["Pulsa Enter o escribe una coma para añadir a alguien.", "Press Enter or type a comma to add someone.", "Pressione Enter ou digite uma vírgula para adicionar alguém."],
  ["Adjuntar como", "Attach as", "Anexar como"],
  ["Compartir informe", "Share report", "Compartilhar relatório"],
  ["Las personas con acceso", "People with access", "Pessoas com acesso"],
  ["Enlace", "Link", "Link"],
  ["Plan Growth · 24 personas", "Growth plan · 24 people", "Plano Growth · 24 pessoas"],
  ["Plan Pro · 9 personas", "Pro plan · 9 people", "Plano Pro · 9 pessoas"],
  ["Norte Educación", "Norte Education", "Norte Educação"],
  ["Plan Starter · 3 personas", "Starter plan · 3 people", "Plano Starter · 3 pessoas"],
  ["Ajustes del espacio", "Workspace settings", "Configurações do espaço"],
  ["Crear espacio de trabajo", "Create workspace", "Criar espaço de trabalho"],
  ["Buscar y atajos", "Search and shortcuts", "Busca e atalhos"],
  ["Estado del servicio", "Service status", "Status do serviço"],
  ["Todos los sistemas operativos", "All systems operational", "Todos os sistemas operacionais"],
  ["hace 2 min", "2 min ago", "há 2 min"],
  ["Marcar todo como leído", "Mark all as read", "Marcar tudo como lido"],
  ["Ir a la bandeja de mensajes", "Go to messages inbox", "Ir para a caixa de mensagens"],
  ["3 nuevas", "3 new", "3 novas"],
  ["Envío programado completado", "Scheduled delivery completed", "Envio agendado concluído"],
  ["Pago rechazado", "Payment declined", "Pagamento recusado"],
  ["Expansión de cuenta", "Account expansion", "Expansão de conta"],
  ["Informe compartido", "Report shared", "Relatório compartilhado"],
  ["Abrir el centro de notificaciones", "Open the notification center", "Abrir a central de notificações"],
  ["Preferencias", "Preferences", "Preferências"],
  ["Ayuda", "Help", "Ajuda"],
  ["Cerrar sesión", "Sign out", "Sair"],
  ["Exportar", "Export", "Exportar"],
  ["Restablecer", "Reset", "Restaurar"],
  ["Aplicar rango", "Apply range", "Aplicar período"],
  ["Hasta 12 meses completos, desde octubre de 2025.", "Up to 12 full months, since October 2025.", "Até 12 meses completos, desde outubro de 2025."],
  ["Cifras fijadas", "Pinned figures", "Números fixados"],
  ["Los cuatro números que el equipo directivo lee primero, para el rango y los filtros de arriba.", "The four numbers the leadership team reads first, for the range and filters above.", "Os quatro números que a diretoria lê primeiro, para o período e os filtros acima."],
  ["Exportar cifras", "Export figures", "Exportar números"],
  ["Ingresos recurrentes", "Recurring revenue", "Receita recorrente"],
  ["MRR al cierre de cada mes frente al periodo de comparación.", "MRR at the close of each month vs. the comparison period.", "MRR no fechamento de cada mês frente ao período de comparação."],
  ["Reparto al cierre del rango.", "Split at the end of the range.", "Distribuição no fim do período."],
  ["Altas y bajas de clientes", "Customer sign-ups and cancellations", "Entradas e saídas de clientes"],
  ["Cuentas nuevas y cancelaciones por mes.", "New accounts and cancellations per month.", "Contas novas e cancelamentos por mês."],
  ["Ventas nuevas, expansión y reactivación, apilados.", "New sales, expansion and reactivation, stacked.", "Vendas novas, expansão e reativação, empilhadas."],
  ["Informes guardados y compartidos", "Saved and shared reports", "Relatórios salvos e compartilhados"],
  ["Abre un informe para ver el gráfico completo y sus números, o usa el menú de cada tarjeta para programarlo, compartirlo o exportarlo.", "Open a report to see the full chart and its numbers, or use each card’s menu to schedule, share or export it.", "Abra um relatório para ver o gráfico completo e seus números, ou use o menu de cada cartão para agendá-lo, compartilhá-lo ou exportá-lo."],
  ["Cuentas con más ingresos", "Top revenue accounts", "Contas com mais receita"],
  ["Ordena por cualquier columna o busca una cuenta. Las cuentas en riesgo tienen uso a la baja en los últimos 30 días.", "Sort by any column or search for an account. At-risk accounts show declining usage over the last 30 days.", "Ordene por qualquer coluna ou pesquise uma conta. As contas em risco têm uso em queda nos últimos 30 dias."],
  ["Exportar CSV", "Export CSV", "Exportar CSV"],
  ["Gráfico", "Chart", "Gráfico"],
  ["Vista previa", "Preview", "Prévia"],
  ["Cancelar", "Cancel", "Cancelar"],
  ["Próximos envíos", "Upcoming deliveries", "Próximos envios"],
  ["Detener envíos", "Stop deliveries", "Parar envios"],
  ["Guardar programación", "Save schedule", "Salvar agendamento"],
  ["Cualquier persona de Norte Labs con el enlace puede ver este informe.", "Anyone at Norte Labs with the link can view this report.", "Qualquer pessoa da Norte Labs com o link pode ver este relatório."],
  ["Copiar", "Copy", "Copiar"],
  ["Guardar acceso", "Save access", "Salvar acesso"],
  ["Empieza en un minuto", "Get started in a minute", "Comece em um minuto"],
  ["Fundamentos", "Foundations", "Fundamentos"],
  ["Área ordenable", "Sortable area", "Área ordenável"],
  ["Rejilla, tipografía y utilidades", "Grid, typography and utilities", "Grade, tipografia e utilitários"],
  ["Variantes", "Variants", "Variantes"],
  ["Pequeños bloques", "Small blocks", "Pequenos blocos"],
  ["Grupos de botones", "Button groups", "Grupos de botões"],
  ["Avatares", "Avatars", "Avatares"],
  ["Formulario", "Form", "Formulário"],
  ["Acceso y campos con adornos", "Sign-in and decorated fields", "Acesso e campos com adornos"],
  ["Selección y entrada avanzada", "Selection and advanced input", "Seleção e entrada avançada"],
  ["Editor, valoración y color", "Editor, rating and color", "Editor, avaliação e cor"],
  ["Hora y cantidades", "Time and quantities", "Horário e quantidades"],
  ["Lista de transferencia", "Transfer list", "Lista de transferência"],
  ["Navegación", "Navigation", "Navegação"],
  ["Barra de navegación y navegación adaptable", "Navigation bar and adaptive navigation", "Barra de navegação e navegação adaptável"],
  ["Barras laterales y menús", "Sidebars and menus", "Barras laterais e menus"],
  ["Pestañas verticales", "Vertical tabs", "Abas verticais"],
  ["Índice que sigue la lectura", "Table of contents that follows reading", "Índice que acompanha a leitura"],
  ["Conecta tus datos", "Connect your data", "Conecte seus dados"],
  ["Elige las métricas", "Choose the metrics", "Escolha as métricas"],
  ["Comparte el informe", "Share the report", "Compartilhe o relatório"],
  ["Navegación inferior (móvil)", "Bottom navigation (mobile)", "Navegação inferior (celular)"],
  ["Avisos y capas", "Notices and layers", "Avisos e camadas"],
  ["Alertas modales", "Alert dialogs", "Alertas modais"],
  ["Anuncios y recorridos", "Announcements and tours", "Anúncios e tours"],
  ["Avisos", "Notices", "Avisos"],
  ["Modales y diálogos", "Modals and dialogs", "Modais e diálogos"],
  ["Capas", "Layers", "Camadas"],
  ["Datos y listas", "Data and lists", "Dados e listas"],
  ["Tabla rayada, con bordes, selección y columnas redimensionables", "Striped table with borders, selection and resizable columns", "Tabela listrada, com bordas, seleção e colunas redimensionáveis"],
  ["Edición en la celda y carga continua", "In-cell editing and infinite loading", "Edição na célula e carregamento contínuo"],
  ["Grupos de lista", "List groups", "Grupos de lista"],
  ["Árbol", "Tree", "Árvore"],
  ["Listas ordenables", "Sortable lists", "Listas ordenáveis"],
  ["Acordeón", "Accordion", "Acordeão"],
  ["Actividad", "Activity", "Atividade"],
  ["Gráficos adicionales", "More charts", "Gráficos adicionais"],
  ["Contenido y medios", "Content and media", "Conteúdo e mídia"],
  ["Tarjeta básica", "Basic card", "Cartão básico"],
  ["Encuentro anual de clientes", "Annual customer meetup", "Encontro anual de clientes"],
  ["Cuota mensual", "Monthly fee", "Mensalidade"],
  ["Últimas facturas", "Latest invoices", "Últimas faturas"],
  ["Nueva oficina en San Isidro", "New office in San Isidro", "Novo escritório em San Isidro"],
  ["Informes programados", "Scheduled reports", "Relatórios agendados"],
  ["Carrusel", "Carousel", "Carrossel"],
  ["Galería de imágenes", "Image gallery", "Galeria de imagens"],
  ["Mapas", "Maps", "Mapas"],
  ["Sedes y almacenes", "Locations and warehouses", "Unidades e armazéns"],
  ["Ruta de reparto", "Delivery route", "Rota de entrega"],
  ["Zonas de cobertura", "Coverage areas", "Áreas de cobertura"],
  ["Elegir una ubicación", "Pick a location", "Escolher um local"],
  ["En una tarjeta", "In a card", "Em um cartão"],
  ["Reproductor de vídeo y audio", "Video and audio player", "Player de vídeo e áudio"],
  ["Antes y después", "Before and after", "Antes e depois"],
  ["Recorte y zoom de imágenes", "Image cropping and zoom", "Recorte e zoom de imagens"],
  ["Documentos y exportación", "Documents and export", "Documentos e exportação"],
  ["Código QR", "QR code", "Código QR"],
  ["Exportar datos", "Export data", "Exportar dados"],
  ["Comprobante", "Receipt", "Comprovante"],
  ["Trabajo en equipo", "Teamwork", "Trabalho em equipe"],
  ["Pantallas y comercio", "Screens and commerce", "Telas e comércio"],
  ["Acceso dentro de un marco de vista previa", "Sign-in inside a preview frame", "Acesso dentro de uma moldura de prévia"],
  ["Divisor", "Divider", "Divisor"],
  ["Cuenta atrás", "Countdown", "Contagem regressiva"],
  ["Tarjeta de pago", "Payment card", "Cartão de pagamento"],
  ["Marca, uso del plan y cuenta", "Brand, plan usage and account", "Marca, uso do plano e conta"],
  ["Buscador por segmentos", "Segmented search", "Busca por segmentos"],
  ["Calendario de rango con tarifas", "Range calendar with rates", "Calendário de período com tarifas"],
  ["Filtros en pastillas y facetas", "Pill filters and facets", "Filtros em pílulas e facetas"],
  ["Fichas de alojamiento y servicios", "Stay and service cards", "Fichas de hospedagem e serviços"],
  ["Precio y viajeros", "Price and guests", "Preço e viajantes"],
  ["Categorías, región y moneda", "Categories, region and currency", "Categorias, região e moeda"],
  ["Servicios del alojamiento", "Property amenities", "Comodidades da hospedagem"],
  ["Itinerario", "Itinerary", "Roteiro"],
  ["Pedidos, ofertas y finanzas", "Orders, deals and finance", "Pedidos, ofertas e finanças"],
  ["Fichas de local y de producto", "Store and product cards", "Fichas de loja e de produto"],
  ["Opciones de producto", "Product options", "Opções de produto"],
  ["Carrito", "Cart", "Carrinho"],
  ["Cupones, código y cantidad", "Coupons, code and quantity", "Cupons, código e quantidade"],
  ["Simulador de crédito y datos clave", "Loan calculator and key facts", "Simulador de crédito e dados principais"],
  ["Contacto y compartir", "Contact and share", "Contato e compartilhar"],
  ["Planes y precios", "Plans and pricing", "Planos e preços"],
  ["Aprendizaje, eventos y herramientas", "Learning, events and tools", "Aprendizagem, eventos e ferramentas"],
  ["Fichas de curso", "Course cards", "Fichas de curso"],
  ["Temario", "Curriculum", "Conteúdo do curso"],
  ["Cuestionario", "Quiz", "Questionário"],
  ["Fichas de video", "Video cards", "Fichas de vídeo"],
  ["Eventos y entrada", "Events and tickets", "Eventos e ingressos"],
  ["Mapa de asientos", "Seat map", "Mapa de assentos"],
  ["Selector de entradas", "Ticket selector", "Seletor de ingressos"],
  ["Botón flotante y aviso de cookies", "Floating button and cookie notice", "Botão flutuante e aviso de cookies"],
  ["Acuerdos", "Agreements", "Acordos"],
  ["Rejilla, tipografía, variantes y piezas pequeñas.", "Grid, typography, variants and small pieces.", "Grade, tipografia, variantes e peças pequenas."],
  ["Campos, selección, editor, archivos y listas de transferencia.", "Fields, selection, editor, files and transfer lists.", "Campos, seleção, editor, arquivos e listas de transferência."],
  ["Barras, menús, pestañas e índices.", "Bars, menus, tabs and tables of contents.", "Barras, menus, abas e índices."],
  ["Mensajes, banners, alertas modales, paneles, tooltips y recorridos guiados.", "Messages, banners, alert dialogs, panels, tooltips and guided tours.", "Mensagens, banners, alertas modais, painéis, tooltips e tours guiados."],
  ["Tablas, listas, árboles y gráficos.", "Tables, lists, trees and charts.", "Tabelas, listas, árvores e gráficos."],
  ["Tarjetas, carrusel, galería, mapas, reproductor, comparador y recorte de imágenes.", "Cards, carousel, gallery, maps, player, comparer and image cropping.", "Cartões, carrossel, galeria, mapas, player, comparador e recorte de imagens."],
  ["Códigos QR, comprobantes imprimibles y descargas en Excel, Word, PDF y más.", "QR codes, printable receipts and downloads in Excel, Word, PDF and more.", "Códigos QR, comprovantes imprimíveis e downloads em Excel, Word, PDF e mais."],
  ["Calendario, tablero y chat.", "Calendar, board and chat.", "Calendário, quadro e chat."],
  ["Pantalla de acceso, marco de vista previa, divisor, cuenta atrás, tarjeta de pago y piezas del armazón (marca, uso y cuenta).", "Sign-in screen, preview frame, divider, countdown, payment card and shell pieces (brand, usage and account).", "Tela de acesso, moldura de prévia, divisor, contagem regressiva, cartão de pagamento e peças da estrutura (marca, uso e conta)."],
  ["Buscador por segmentos, calendario de tarifas, viajeros, filtros, fichas de alojamiento y servicios, reseñas, precio e itinerario.", "Segmented search, rate calendar, guests, filters, stay and service cards, reviews, price and itinerary.", "Busca por segmentos, calendário de tarifas, viajantes, filtros, fichas de hospedagem e serviços, avaliações, preço e roteiro."],
  ["Fichas de local y producto, opciones, carrito, cupones, seguimiento del pedido, cambio de moneda, simulador de crédito, datos clave, contacto y planes.", "Store and product cards, options, cart, coupons, order tracking, currency exchange, loan calculator, key facts, contact and plans.", "Fichas de loja e produto, opções, carrinho, cupons, acompanhamento do pedido, câmbio, simulador de crédito, dados principais, contato e planos."],
  ["Cursos, temario, cuestionarios, comentarios, videos, eventos, asientos y entradas, pizarra, convertidor de archivos, botón flotante y aviso de cookies.", "Courses, curriculum, quizzes, comments, videos, events, seats and tickets, whiteboard, file converter, floating button and cookie notice.", "Cursos, conteúdo do curso, questionários, comentários, vídeos, eventos, assentos e ingressos, quadro, conversor de arquivos, botão flutuante e aviso de cookies."],
  // Paleta de comandos, selectores y galería
  ["Páginas", "Pages", "Páginas"],
  ["Acciones", "Actions", "Ações"],
  ["Crear un informe", "Create a report", "Criar um relatório"],
  ["Cambiar tema claro / oscuro", "Toggle light / dark theme", "Alternar tema claro / escuro"],
  ["Exportar cifras fijadas", "Export pinned figures", "Exportar números fixados"],
  ["Destacados", "Starred", "Destaques"],
  ["Programados", "Scheduled", "Agendados"],
  ["Más recientes", "Most recent", "Mais recentes"],
  ["Más abiertos", "Most opened", "Mais abertos"],
  ["Nombre, A–Z", "Name, A–Z", "Nome, A–Z"],
  ["Tarjetas", "Cards", "Cartões"],
  ["Lista", "List", "Lista"],
  ["Formularios, navegación, avisos, tableros y paneles de SAMI.", "SAMI forms, navigation, notices, boards and dashboards.", "Formulários, navegação, avisos, quadros e painéis do SAMI."],
  ["Ver dashboard", "View dashboard", "Ver painel"],
  ["Categorías de componentes", "Component categories", "Categorias de componentes"],
  ["Cómo implementar esta página", "How to build this page", "Como implementar esta página"],
  ["Instalación y uso", "Install and use", "Instalação e uso"],
  ["Ancho de la barra oscura", "Dark sidebar width", "Largura da barra escura"],
  ["Barra lateral oscura", "Dark sidebar", "Barra lateral escura"],
  ["Barra lateral clara", "Light sidebar", "Barra lateral clara"],
  ["Idioma", "Language", "Idioma"],
];

const MAPS = { en: new Map(), pt: new Map() };
// Primero los textos de las páginas de componentes: si un texto ya estaba en la demo, gana su traducción
DOCS_DICT.concat(DICT, GALLERY_DICT).forEach(([es, en, pt]) => {
  MAPS.en.set(es, en);
  MAPS.pt.set(es, pt);
});

export const DEMO_LANGS = ['es', 'en', 'pt'];
const STORAGE = 'sami-lang';

/** Idioma de la demo (el de <html lang>). */
export function demoLang() {
  const l = (document.documentElement.getAttribute('lang') || 'es').slice(0, 2).toLowerCase();
  return DEMO_LANGS.indexOf(l) >= 0 ? l : 'es';
}

/** Traduce un texto en español al idioma actual (si está en el diccionario). */
export function tr(text) {
  if (!text) return text;
  const map = MAPS[demoLang()];
  if (!map) return text;
  const key = String(text).trim();
  let hit = map.get(key);
  // Textos compuestos («Formularios › Validación», «Cotización · detalle»): parte por parte
  if (hit === undefined && /\s[·›]\s/.test(key)) {
    const parts = key.split(/(\s[·›]\s)/);
    const out = parts.map(p => (/^\s[·›]\s$/.test(p) ? p : map.has(p) ? map.get(p) : p)).join('');
    if (out !== key) hit = out;
  }
  return hit === undefined ? text : String(text).replace(key, hit);
}

const ATTRS = ['label', 'heading', 'text', 'holder', 'note', 'subheading', 'description', 'placeholder', 'aria-label', 'title', 'footer-heading', 'footer-description', 'link-label', 'value-text', 'search-placeholder', 'meta', 'hint', 'caption', 'empty-text', 'target-label', 'delta-label', 'link-text', 'action-label', 'menu-label', 'eyebrow', 'image-alt', 'excerpt', 'category', 'badge', 'dates', 'image-tag', 'price-note', 'price-unit', 'due-label', 'total-label', 'alt', 'categories-label', 'error', 'pattern-message', 'required-message', 'label-open', 'back-label', 'filter-placeholder', 'pages-label', 'prev-label', 'next-label', 'submit-label', 'checkout-label', 'annual-note', 'message'];
const JSON_ATTRS = ['workspaces', 'workspace-actions', 'footer-menu', 'options', 'items', 'methods', 'lanes', 'segments', 'images', 'actions', 'categories'];
const SKIP = /^(SCRIPT|STYLE|CODE|PRE|TEXTAREA|SAMI-CODE-SNIPPET|SAMI-ICON|SVG)$/;
const textSrc = new WeakMap();
const attrSrc = new WeakMap();

/** Claves de datos que nunca se traducen (identificadores, valores, URLs, fechas…). */
const KEEP_KEYS = /^(id|key|value|values|href|src|icon|type|tone|variant|color|image|images|avatar|logo|start|end|date|time|at|from|to|code|currency|group|target|route|kind|status|lang|format|unit|sku|email|phone|lat|lng|x|y|w|h)$/i;

/** Traduce en profundidad los textos de un valor JSON (listas y objetos). */
function translateDeep(v, key) {
  if (typeof v === 'string') {
    // `value` con espacios es un texto para leer («Depende del recorrido»), no un identificador
    if (key === 'value' && /\s/.test(v.trim())) return tr(v);
    return key && KEEP_KEYS.test(key) ? v : tr(v);
  }
  if (Array.isArray(v)) return v.map(x => translateDeep(x, key));
  if (v && typeof v === 'object') {
    const out = {};
    // En `tones` ({"Activa": "success"}) las claves son los textos de las filas: se traducen igual
    Object.keys(v).forEach(k => (out[key === 'tones' ? tr(k) : k] = key === 'tones' ? v[k] : translateDeep(v[k], k)));
    return out;
  }
  return v;
}

function translateJson(value) {
  try {
    return JSON.stringify(translateDeep(JSON.parse(value)));
  } catch (e) {
    return value;
  }
}

/** ¿El atributo lleva JSON (lista u objeto)? */
const looksJson = v => /^\s*[[{]/.test(v || '');

/**
 * Párrafos de ayuda de las tarjetas: mezclan texto y `<code>`, así que se traducen enteros
 * (la clave es su HTML con los espacios colapsados) en lugar de trozo a trozo.
 */
const HTML_UNITS = '.sami-gallery-help';
const htmlSrc = new WeakMap();
const normHtml = s => s.replace(/\s+/g, ' ').trim();

function translateHtmlUnits(root) {
  if (!root.querySelectorAll) return;
  const map = MAPS[demoLang()];
  const els = Array.prototype.slice.call(root.querySelectorAll(HTML_UNITS));
  if (root.matches && root.matches(HTML_UNITS)) els.unshift(root);
  els.forEach(el => {
    let rec = htmlSrc.get(el);
    const cur = el.innerHTML;
    if (!rec || cur !== rec.out) htmlSrc.set(el, (rec = { src: cur, out: cur }));
    const hit = map ? map.get(normHtml(rec.src)) : undefined;
    const next = hit === undefined ? rec.src : hit;
    if (cur !== next) el.innerHTML = next;
    rec.out = el.innerHTML;
  });
}

/** El texto está dentro de un párrafo de ayuda ya traducido entero. */
const inTranslatedUnit = el => {
  const rec = el.classList && el.classList.contains('sami-gallery-help') ? htmlSrc.get(el) : null;
  return !!rec && rec.src !== rec.out;
};

/**
 * Traduce textos y atributos de `root` al idioma actual. Recuerda el original en
 * español, así que se puede volver a llamar tras cambiar de idioma (también a «es»).
 */
export function translateDom(root = document.body) {
  if (!root) return;
  translateHtmlUnits(root);
  // Textos. Se guarda el original y lo último que escribimos: si el componente cambió
  // el texto después (un contador, otro estado), ese valor nuevo pasa a ser el original.
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      // translate="no" (estándar HTML): teclas de teclados, códigos… se dejan tal cual
      for (let el = node.parentElement; el && el !== root.parentElement; el = el.parentElement) if (SKIP.test(el.tagName) || el.getAttribute('translate') === 'no' || inTranslatedUnit(el)) return NodeFilter.FILTER_REJECT;
      return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    let rec = textSrc.get(node);
    if (!rec || node.nodeValue !== rec.out) textSrc.set(node, (rec = { src: node.nodeValue, out: node.nodeValue }));
    const next = tr(rec.src);
    rec.out = next;
    if (node.nodeValue !== next) node.nodeValue = next;
  });
  // Atributos
  const els = root.querySelectorAll ? [root].concat(Array.prototype.slice.call(root.querySelectorAll('*'))) : [];
  els.forEach(el => {
    // sami-code-snippet: se traduce su título, nunca el código que contiene
    if (!el.getAttribute || (SKIP.test(el.tagName) && el.tagName !== 'SAMI-CODE-SNIPPET')) return;
    if (el.closest && el.closest('[translate="no"]')) return;
    let saved = attrSrc.get(el);
    const names = ATTRS.concat(JSON_ATTRS);
    // El texto de ejemplo de un campo de búsqueda («2 adultos · 1 niño») también se traduce
    if (el.tagName === 'SAMI-SEARCH-FIELD') names.push('value');
    // Cualquier otro atributo con JSON (tabs, rows, events, columns…) también se traduce
    for (let i = 0; i < el.attributes.length; i++) {
      const at = el.attributes[i];
      if (names.indexOf(at.name) < 0 && at.name !== 'style' && at.name.indexOf('data-') !== 0 && looksJson(at.value)) names.push(at.name);
    }
    names.forEach(name => {
      if (!el.hasAttribute(name)) return;
      if (!saved) attrSrc.set(el, (saved = {}));
      const cur = el.getAttribute(name);
      let rec = saved[name];
      if (!rec || cur !== rec.out) saved[name] = rec = { src: cur, out: cur };
      const next = JSON_ATTRS.indexOf(name) >= 0 || looksJson(rec.src) ? (demoLang() === 'es' ? rec.src : translateJson(rec.src)) : tr(rec.src);
      rec.out = next;
      if (cur !== next) el.setAttribute(name, next);
    });
  });
}

/**
 * Traduce `root` ahora y cada vez que cambie (componentes que terminan de cargarse,
 * vistas nuevas…). Agrupa los cambios para no recorrer la página en cada uno.
 */
export function autoTranslate(root = document.body) {
  translateDom(root);
  if (typeof MutationObserver === 'undefined' || root.__samiAutoTr) return;
  let timer = 0;
  const obs = new MutationObserver(() => {
    if (demoLang() === 'es' && !timer) return; // en español no hay nada que traducir
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = 0;
      obs.disconnect();
      translateDom(root);
      obs.observe(root, OPTS);
    }, 120);
  });
  const OPTS = { childList: true, subtree: true, characterData: true };
  obs.observe(root, OPTS);
  root.__samiAutoTr = obs;
}

/** Aplica el idioma guardado antes de pintar (lo llama el <head>). */
export function initialLang() {
  try {
    return localStorage.getItem(STORAGE) || 'es';
  } catch (e) {
    return 'es';
  }
}
