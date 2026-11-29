export const metadata = { robots: { index: false } }

export default function RenderLayout({ children }: { children: React.ReactNode }) {
  return <div style={{ position: 'fixed', inset: 0, background: 'transparent' }}>{children}<style>{'html,body{background:transparent!important}'}</style></div>
}
