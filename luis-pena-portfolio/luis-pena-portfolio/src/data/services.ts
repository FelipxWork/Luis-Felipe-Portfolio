/**
 * Servicios. Textos en i18n (`services.items.<id>`); aquí solo el orden y el ícono (Lucide).
 */
export const services = [
  { id: 'webApps', icon: 'AppWindow' },
  { id: 'adminSystems', icon: 'LayoutDashboard' },
  { id: 'inventory', icon: 'Boxes' },
  { id: 'invoicing', icon: 'ReceiptText' },
  { id: 'automation', icon: 'Workflow' },
  { id: 'ai', icon: 'Sparkles' },
  { id: 'customSoftware', icon: 'Code2' },
  { id: 'digitalSolutions', icon: 'Store' },
] as const

export type ServiceId = (typeof services)[number]['id']
