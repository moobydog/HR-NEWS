"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookmarkCheck, Download, X, ChevronUp, ChevronDown, Copy } from "lucide-react"


interface NewsItem {
  id: string
  title: string
  summary: string
  url: string
  publishedAt: string
  source: string
  selected: boolean
  keywords: string[]
  press?: string
  category?: string
}

interface SelectedNewsProps {
  newsItems: NewsItem[]
  setNewsItems: (items: NewsItem[]) => void
}

function arrayMove<T>(array: T[], from: number, to: number): T[] {
  const newArray = [...array]
  const [removed] = newArray.splice(from, 1)
  newArray.splice(to, 0, removed)
  return newArray
}

function NewsItemRow({
  item,
  index,
  onRemove,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: {
  item: NewsItem
  index: number
  onRemove: (id: string) => void
  onMoveUp: (id: string) => void
  onMoveDown: (id: string) => void
  isFirst: boolean
  isLast: boolean
}) {
  return (
    <div className="rounded-xl bg-card px-4 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center gap-2.5 hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-shadow">
      <Badge className="shrink-0 rounded-md bg-[#3182f6]/10 text-[#3182f6] text-[11px] font-bold px-1.5 py-0 border-0 shadow-none">
        {index + 1}
      </Badge>
      {item.title && (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="group min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-foreground group-hover:text-[#3182f6] transition-colors">
            {item.title}
          </p>
        </a>
      )}
      <div className="flex shrink-0 items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-lg text-muted-foreground/50 hover:text-foreground"
          onClick={() => onMoveUp(item.id)}
          disabled={isFirst}
          aria-label="위로 이동"
        >
          <ChevronUp className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-lg text-muted-foreground/50 hover:text-foreground"
          onClick={() => onMoveDown(item.id)}
          disabled={isLast}
          aria-label="아래로 이동"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-lg text-muted-foreground/50 hover:text-destructive"
          onClick={() => onRemove(item.id)}
          aria-label="선택 해제"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
}

export function SelectedNews({ newsItems, setNewsItems }: SelectedNewsProps) {
  const selectedNewsItems = newsItems.filter((item) => item.selected)

  const removeFromSelected = (id: string) => {
    setNewsItems(newsItems.map((item) => (item.id === id ? { ...item, selected: false } : item)))
  }

  const moveUp = (id: string) => {
    const idx = selectedNewsItems.findIndex((item) => item.id === id)
    if (idx > 0) {
      const newSelected = arrayMove(selectedNewsItems, idx, idx - 1)
      const unselected = newsItems.filter((item) => !item.selected)
      setNewsItems([...unselected, ...newSelected])
    }
  }

  const moveDown = (id: string) => {
    const idx = selectedNewsItems.findIndex((item) => item.id === id)
    if (idx < selectedNewsItems.length - 1) {
      const newSelected = arrayMove(selectedNewsItems, idx, idx + 1)
      const unselected = newsItems.filter((item) => !item.selected)
      setNewsItems([...unselected, ...newSelected])
    }
  }

  const exportSelected = () => {
    const data = selectedNewsItems.map((item) => ({
      title: item.title,
      summary: item.summary,
      url: item.url,
      publishedAt: item.publishedAt,
      source: item.source,
      keywords: item.keywords,
    }))
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `\uC120\uD0DD\uB274\uC2A4-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const copyAsText = async () => {
    const convertPress = (press: string) => {
      const map: Record<string, string> = {
        "ebn.co.kr": "EBN", "news.sbs.co.kr": "SBS", "news.kbs.co.kr": "KBS",
        "news.mbc.co.kr": "MBC", "news.jtbc.co.kr": "JTBC",
        "news.chosun.com": "\uC870\uC120\uC77C\uBCF4", "news.donga.com": "\uB3D9\uC544\uC77C\uBCF4",
        "news.joins.com": "\uC911\uC559\uC77C\uBCF4", "news.hani.co.kr": "\uD55C\uACA8\uB808",
        "news.khan.co.kr": "\uACBD\uD5A5\uC2E0\uBB38", "news.mk.co.kr": "\uB9E4\uC77C\uACBD\uC81C",
        "news.heraldcorp.com": "\uD5E4\uB7F4\uB4DC\uACBD\uC81C", "news.mt.co.kr": "\uBA38\uB2C8\uD22C\uB370\uC774",
        "news.sedaily.com": "\uC11C\uC6B8\uACBD\uC81C", "news.yna.co.kr": "\uC5F0\uD569\uB274\uC2A4",
      }
      if (map[press]) return map[press]
      for (const [key, value] of Object.entries(map)) {
        if (press.toLowerCase().includes(key)) return value
      }
      return press
    }

    // Plain text version (fallback)
    const plainLines = selectedNewsItems.map((item, i) => {
      const cat = item.category ? `[${item.category.replace(/[\[\]]/g, "")}]` : ""
      const src = convertPress(item.press || item.source || "")
      return `${i + 1}. ${cat} ${item.title} (${src})\n${item.url}`
    })
    const plainText = `안녕하십니까.\n\n\n인재개발실 인사/문화팀 입니다.\n오늘의 주요 기사를 게시합니다.\n\n${plainLines.join("\n\n")}\n`

    // HTML version with hyperlinks on titles
    const htmlLines = selectedNewsItems.map((item, i) => {
      const cat = item.category ? `[${item.category.replace(/[\[\]]/g, "")}]` : ""
      const src = convertPress(item.press || item.source || "")
      return `${i + 1}. ${cat} <a href="${item.url}">${item.title}</a> (${src})`
    })
    const html = `안녕하십니까.<br><br><br>인재개발실 인사/문화팀 입니다.<br>오늘의 주요 기사를 게시합니다.<br><br>${htmlLines.join("<br><br>")}<br>`

    try {
      const clipboardItem = new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([plainText], { type: "text/plain" }),
      })
      await navigator.clipboard.write([clipboardItem])
      alert("클립보드에 복사되었습니다!")
    } catch {
      // Fallback for browsers that don't support ClipboardItem
      await navigator.clipboard.writeText(plainText)
      alert("클립보드에 복사되었습니다! (텍스트 전용)")
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="rounded-2xl bg-card px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-foreground flex items-center gap-2">
            <BookmarkCheck className="h-4 w-4 text-[#3182f6]" />
            {"\uC120\uD0DD\uB41C \uB274\uC2A4"}
          </h2>
          <p className="text-[12px] text-muted-foreground mt-0.5">
            {selectedNewsItems.length}{"\uAC74 \uC120\uD0DD\uB428"}
          </p>
        </div>
        {selectedNewsItems.length > 0 && (
          <div className="flex gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={copyAsText}
              className="rounded-lg text-[12px] h-8 text-muted-foreground hover:text-foreground"
            >
              <Copy className="mr-1 h-3.5 w-3.5" />
              {"\uBCF5\uC0AC"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={exportSelected}
              className="rounded-lg text-[12px] h-8 text-muted-foreground hover:text-foreground"
            >
              <Download className="mr-1 h-3.5 w-3.5" />
              {"\uB0B4\uBCF4\uB0B4\uAE30"}
            </Button>
          </div>
        )}
      </div>

      {/* List */}
      {selectedNewsItems.length === 0 ? (
        <div className="rounded-2xl bg-card p-12 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col items-center text-center">
          <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center mb-4">
            <BookmarkCheck className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-[15px] font-semibold text-foreground">{"\uC120\uD0DD\uB41C \uB274\uC2A4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4"}</p>
          <p className="text-[13px] text-muted-foreground mt-1">{"\uAC80\uC0C9 \uACB0\uACFC\uC5D0\uC11C \uB274\uC2A4\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694."}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          {selectedNewsItems.map((item, index) => (
            <NewsItemRow
              key={item.id}
              item={item}
              index={index}
              onRemove={removeFromSelected}
              onMoveUp={moveUp}
              onMoveDown={moveDown}
              isFirst={index === 0}
              isLast={index === selectedNewsItems.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
