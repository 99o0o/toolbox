import ToolCard from '@/components/ToolCard'
import { TOOL_GROUPS, getTool, toolsOfGroup, type Tool } from '@/registry/tools'
import { favoriteTools, recentTools, toggleFavoriteTool, useStore } from '@/lib/storage'

function resolveTools(ids: string[]): Tool[] {
  return ids.map(getTool).filter((tool): tool is Tool => tool !== undefined)
}

export default function Home() {
  const recentIds = useStore(recentTools)
  const favoriteIds = useStore(favoriteTools)

  const recent = resolveTools(recentIds)
  const favorites = resolveTools(favoriteIds)
  const isFavorite = (id: string) => favoriteIds.includes(id)

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-xl font-semibold">Личный комбайн</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Инструменты открываются без сети, данные хранятся только в этом браузере.
        </p>
      </header>

      <section>
        <h2 className="mb-2 font-semibold">Недавние</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-neutral-500">Пока пусто — откройте любой инструмент.</p>
        ) : (
          <ul className="space-y-2">
            {recent.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                favorite={isFavorite(tool.id)}
                onToggleFavorite={toggleFavoriteTool}
              />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-2 font-semibold">Избранное</h2>
        {favorites.length === 0 ? (
          <p className="text-sm text-neutral-500">Отметьте звёздочкой то, чем пользуетесь чаще.</p>
        ) : (
          <ul className="space-y-2">
            {favorites.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                favorite
                onToggleFavorite={toggleFavoriteTool}
              />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-2 font-semibold">Все инструменты</h2>
        <div className="space-y-4">
          {TOOL_GROUPS.map((group) => {
            const tools = toolsOfGroup(group.id)
            if (tools.length === 0) return null
            return (
              <div key={group.id}>
                <h3 className="mb-1 text-sm font-semibold text-neutral-700">{group.title}</h3>
                <ul className="space-y-2">
                  {tools.map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      favorite={isFavorite(tool.id)}
                      onToggleFavorite={toggleFavoriteTool}
                    />
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
