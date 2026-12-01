import { NavLink } from 'react-router-dom'
import { TOOL_GROUPS, toolsOfGroup } from '@/registry/tools'

type SidebarProps = {
  open: boolean
  onNavigate: () => void
}

export default function Sidebar({ open, onNavigate }: SidebarProps) {
  return (
    <aside
      className={`${open ? 'block' : 'hidden'} border-b border-neutral-300 md:block md:w-64 md:shrink-0 md:border-b-0 md:border-r`}
    >
      <nav className="px-3 py-3 text-sm">
        {TOOL_GROUPS.map((group) => {
          const tools = toolsOfGroup(group.id)
          return (
            <section key={group.id} className="mb-4">
              <h2 className="mb-1 font-semibold">{group.title}</h2>
              {tools.length === 0 ? (
                <p className="text-neutral-500">скоро</p>
              ) : (
                <ul className="space-y-1">
                  {tools.map((tool) => (
                    <li key={tool.id}>
                      <NavLink
                        to={`/tool/${tool.id}`}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `block break-words underline-offset-2 hover:underline ${
                            isActive ? 'font-semibold underline' : ''
                          }`
                        }
                      >
                        {tool.title}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </nav>
    </aside>
  )
}
