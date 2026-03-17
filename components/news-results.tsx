"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { RefreshCw, Calendar, Building2, Search } from "lucide-react"

interface NewsItem {
  id: string
  title: string
  summary: string
  url: string
  publishedAt: string
  source: string
  selected: boolean
  keywords: string[]
  score?: number
  category?: string
  press?: string
}

interface NewsResultsProps {
  newsItems: NewsItem[]
  setNewsItems: (items: NewsItem[]) => void
  isLoading: boolean
  onRefresh: () => void
  errorMessage?: string | null
}

export function NewsResults({ newsItems, setNewsItems, isLoading, onRefresh, errorMessage }: NewsResultsProps) {
  const toggleNewsSelection = (id: string) => {
    setNewsItems(newsItems.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item)))
  }

  const selectedCount = newsItems.filter((item) => item.selected).length
  const allSelected = newsItems.length > 0 && selectedCount === newsItems.length

  const toggleSelectAll = () => {
    const newState = !allSelected
    setNewsItems(newsItems.map((item) => ({ ...item, selected: newState })))
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-card p-12 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col items-center justify-center">
        <div className="h-10 w-10 rounded-full bg-[#3182f6]/10 flex items-center justify-center mb-4">
          <RefreshCw className="h-5 w-5 animate-spin text-[#3182f6]" />
        </div>
        <p className="text-[15px] font-semibold text-foreground">{"\uB274\uC2A4\uB97C \uAC80\uC0C9\uD558\uACE0 \uC788\uC2B5\uB2C8\uB2E4"}</p>
        <p className="text-[13px] text-muted-foreground mt-1">{"\uCD5C\uC2E0 \uB274\uC2A4\uB97C \uC218\uC9D1 \uC911\uC785\uB2C8\uB2E4..."}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="rounded-2xl bg-card px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          {newsItems.length > 0 && (
            <Checkbox
              checked={allSelected}
              onCheckedChange={toggleSelectAll}
              className="h-[18px] w-[18px] rounded-[5px] border-border data-[state=checked]:bg-[#3182f6] data-[state=checked]:border-[#3182f6]"
            />
          )}
          <div>
            <h2 className="text-[15px] font-semibold text-foreground">{"검색 결과"}</h2>
            <p className="text-[12px] text-muted-foreground mt-0.5">
              {"총 "}
              <span className="font-semibold text-foreground">{newsItems.length}</span>
              {"건"}
              {selectedCount > 0 && (
                <span className="text-[#3182f6] font-semibold">
                  {" · "}{selectedCount}{"건 선택"}
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {selectedCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setNewsItems(newsItems.map((item) => ({ ...item, selected: false })))}
              className="rounded-lg text-[12px] text-muted-foreground hover:text-foreground h-8"
            >
              {"선택 해제"}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            className="rounded-lg text-[12px] text-muted-foreground hover:text-foreground h-8"
          >
            <RefreshCw className="mr-1 h-3.5 w-3.5" />
            {"새로고침"}
          </Button>
        </div>
      </div>

      {/* Error */}
      {errorMessage && (
        <div className="rounded-2xl bg-destructive/5 border border-destructive/10 p-6 flex flex-col items-center text-center">
          <div className="h-9 w-9 rounded-full bg-destructive/10 flex items-center justify-center mb-3">
            <span className="text-[14px] font-bold text-destructive">{"!"}</span>
          </div>
          <p className="text-[14px] font-semibold text-destructive">{"API \uC624\uB958"}</p>
          <p className="text-[12px] text-muted-foreground mt-1 max-w-sm">{errorMessage}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 rounded-lg text-[12px]"
            onClick={onRefresh}
          >
            {"\uB2E4\uC2DC \uC2DC\uB3C4"}
          </Button>
        </div>
      )}

      {/* Empty state */}
      {!errorMessage && newsItems.length === 0 && !isLoading && (
        <div className="rounded-2xl bg-card p-12 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col items-center text-center">
          <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center mb-4">
            <Search className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-[15px] font-semibold text-foreground">{"\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4"}</p>
          <p className="text-[13px] text-muted-foreground mt-1">{"\uD0A4\uC6CC\uB4DC\uB97C \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uAC80\uC0C9\uD574 \uC8FC\uC138\uC694."}</p>
        </div>
      )}

      {/* News list */}
      {!errorMessage && newsItems.length > 0 && (
        <div className="flex flex-col gap-2">
          {newsItems.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl bg-card px-5 py-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all cursor-pointer hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] ${
                item.selected ? "ring-1 ring-[#3182f6] bg-[#3182f6]/[0.02]" : ""
              }`}
              onClick={() => toggleNewsSelection(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") toggleNewsSelection(item.id)
              }}
              role="button"
              tabIndex={0}
            >
              <div className="flex gap-3">
                <Checkbox
                  checked={item.selected}
                  onCheckedChange={() => toggleNewsSelection(item.id)}
                  className="mt-0.5 h-[18px] w-[18px] rounded-[5px] border-border data-[state=checked]:bg-[#3182f6] data-[state=checked]:border-[#3182f6]"
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="flex-1 min-w-0">
                  {item.title && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <h3 className="text-[14px] font-semibold text-foreground leading-snug group-hover:text-[#3182f6] transition-colors">
                        {item.title}
                      </h3>
                    </a>
                  )}
                  {item.summary && (
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">{item.summary}</p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {item.score && (
                      <Badge className="rounded-md bg-[#3182f6]/10 text-[#3182f6] text-[11px] font-semibold px-1.5 py-0 border-0 shadow-none">
                        {"\uC810\uC218 "}{item.score}
                      </Badge>
                    )}
                    {item.category && (
                      <Badge variant="outline" className="rounded-md text-[11px] px-1.5 py-0 border-border text-muted-foreground shadow-none">
                        {item.category}
                      </Badge>
                    )}
                    {(item.press || item.source) && (
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Building2 className="h-3 w-3" />
                        {item.press || item.source}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatDate(item.publishedAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
