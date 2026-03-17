"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Settings2, BookmarkCheck } from "lucide-react"
import { KeywordManager } from "@/components/keyword-manager"
import { NewsResults } from "@/components/news-results"
import { SelectedNews } from "@/components/selected-news"

interface Keyword {
  id: string
  text: string
  active: boolean
}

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

export default function NewsScrapingApp() {
  useEffect(() => {
    console.log("[v0] NewsScrapingApp mounted successfully")
  }, [])

  const [keywords, setKeywords] = useState<Keyword[]>([
    { id: "1", text: "인사제도", active: true },
    { id: "2", text: "노동정책", active: true },
    { id: "3", text: "노동법", active: true },
    { id: "4", text: "HR", active: true },
    { id: "5", text: "노동조합", active: true },
    { id: "6", text: "노동위원회", active: true },
    { id: "7", text: "조직문화", active: true },
    { id: "8", text: "평가제도", active: true },
    { id: "9", text: "성과급", active: true },
    { id: "10", text: "평가보상", active: true },
    { id: "11", text: "채용", active: true },
    { id: "12", text: "핵심인재", active: true },
    { id: "13", text: "성과관리", active: true },
    { id: "14", text: "근로시간", active: true },
    { id: "15", text: "민주노총", active: true },
    { id: "16", text: "한국노총", active: true },
    { id: "17", text: "온보딩", active: true },
    { id: "18", text: "직무평가", active: true },
    { id: "19", text: "평균임금", active: true },
    { id: "20", text: "통상임금", active: true },
  ])

  const [newsItems, setNewsItems] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("keywords")
  const [newsCount, setNewsCount] = useState(20)
  const [searchTime, setSearchTime] = useState(24)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Ref to track the current in-flight request — prevents duplicate calls
  const abortControllerRef = useRef<AbortController | null>(null)
  const isSearchingRef = useRef(false)

  const handleSearch = useCallback(async () => {
    // Prevent duplicate simultaneous calls
    if (isSearchingRef.current) {
      console.log("[v0] Search already in progress, skipping")
      return
    }

    // Cancel any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    isSearchingRef.current = true
    const controller = new AbortController()
    abortControllerRef.current = controller

    console.log("[v0] handleSearch called")
    setIsLoading(true)
    setErrorMessage(null)
    const activeKeywords = keywords.filter((k) => k.active)
    console.log("[v0] Active keywords:", activeKeywords.length)

    try {
      console.log("[v0] Fetching /api/news-search...")
      const response = await fetch("/api/news-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keywords: activeKeywords.map((k) => k.text),
          newsCount,
          time: searchTime,
        }),
        signal: controller.signal,
      })

      // If this request was aborted (replaced by newer), stop here
      if (controller.signal.aborted) return

      console.log("[v0] Response status:", response.status)
      const data = await response.json()
      console.log("[v0] Response data: success=", data.success, "total=", data.total)

      if (!data.success) {
        setErrorMessage(data.message || data.error || "API 오류가 발생했습니다.")
        setNewsItems([])
        setActiveTab("results")
        return
      }

      const transformedNews: NewsItem[] =
        data.news?.map((item: any, index: number) => ({
          id: `news-${Date.now()}-${index}`,
          title: item.title || "",
          summary: item.summary || item.content || "",
          url: item.url || "#",
          publishedAt: item.publishedAt || item.date || new Date().toISOString(),
          source: item.source || "",
          selected: false,
          keywords: item.keywords || activeKeywords.map((k) => k.text),
          score: item.score,
          category: item.category,
          press: item.press,
        })) || []

      setNewsItems(transformedNews)
      setActiveTab("results")
    } catch (error) {
      // Don't show error if the request was intentionally aborted
      if (error instanceof Error && error.name === "AbortError") {
        console.log("[v0] Request was cancelled")
        return
      }
      console.error("[v0] Fetch error:", error)
      let errorMsg = "알 수 없는 오류가 발생했습니다."
      if (error instanceof Error) {
        if (error.message === "Failed to fetch") {
          errorMsg = "서버 연결에 실패했습니다."
        } else {
          errorMsg = error.message
        }
      }
      setErrorMessage(errorMsg)
      setNewsItems([])
      setActiveTab("results")
    } finally {
      isSearchingRef.current = false
      abortControllerRef.current = null
      setIsLoading(false)
    }
  }, [keywords, newsCount, searchTime])

  const selectedNewsCount = newsItems.filter((item) => item.selected).length
  const activeKeywordCount = keywords.filter((k) => k.active).length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-xl border-b border-border">
        <div className="mx-auto max-w-3xl px-5 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-foreground">
                {"GS E&R News Monitoring"}
              </h1>
              <p className="text-[12px] text-muted-foreground mt-0.5">
                {"인재개발실 인사/문화팀 · 실시간 뉴스 모니터링"}
              </p>
            </div>
            {selectedNewsCount > 0 && (
              <div className="flex items-center gap-1.5 rounded-full bg-[#3182f6]/10 px-3 py-1.5">
                <BookmarkCheck className="h-3 w-3 text-[#3182f6]" />
                <span className="text-[11px] font-medium text-[#3182f6]">
                  {selectedNewsCount}{"건 선택"}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-3xl px-5 py-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4 grid w-full grid-cols-3 h-11 rounded-xl bg-secondary p-1">
            <TabsTrigger
              value="keywords"
              className="rounded-lg text-[13px] font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm"
            >
              <Settings2 className="mr-1.5 h-3.5 w-3.5" />
              {"\uD0A4\uC6CC\uB4DC"}
            </TabsTrigger>
            <TabsTrigger
              value="results"
              className="rounded-lg text-[13px] font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm"
            >
              <Search className="mr-1.5 h-3.5 w-3.5" />
              {"\uAC80\uC0C9 \uACB0\uACFC"}
            </TabsTrigger>
            <TabsTrigger
              value="selected"
              className="rounded-lg text-[13px] font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm"
            >
              <BookmarkCheck className="mr-1.5 h-3.5 w-3.5" />
              {"\uC120\uD0DD "}
              {selectedNewsCount > 0 && (
                <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#3182f6] px-1 text-[10px] font-bold text-white">
                  {selectedNewsCount}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="keywords">
            <KeywordManager
              keywords={keywords}
              setKeywords={setKeywords}
              onSearch={handleSearch}
              isLoading={isLoading}
              newsCount={newsCount}
              setNewsCount={setNewsCount}
              searchTime={searchTime}
              setSearchTime={setSearchTime}
            />
          </TabsContent>
          <TabsContent value="results">
            <NewsResults
              newsItems={newsItems}
              setNewsItems={setNewsItems}
              isLoading={isLoading}
              onRefresh={handleSearch}
              errorMessage={errorMessage}
            />
          </TabsContent>
          <TabsContent value="selected">
            <SelectedNews newsItems={newsItems} setNewsItems={setNewsItems} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
