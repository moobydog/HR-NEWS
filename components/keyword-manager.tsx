"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, X, Search, RefreshCw } from "lucide-react"

interface Keyword {
  id: string
  text: string
  active: boolean
}

interface KeywordManagerProps {
  keywords: Keyword[]
  setKeywords: (keywords: Keyword[]) => void
  onSearch: () => void
  isLoading: boolean
  newsCount: number
  setNewsCount: (count: number) => void
  searchTime: number
  setSearchTime: (time: number) => void
}

export function KeywordManager({
  keywords,
  setKeywords,
  onSearch,
  isLoading,
  newsCount,
  setNewsCount,
  searchTime,
  setSearchTime,
}: KeywordManagerProps) {
  const [newKeyword, setNewKeyword] = useState("")

  const addKeyword = () => {
    const trimmed = newKeyword.trim()
    if (trimmed && !keywords.some((k) => k.text === trimmed)) {
      setKeywords([...keywords, { id: Date.now().toString(), text: trimmed, active: true }])
      setNewKeyword("")
    }
  }

  const removeKeyword = (id: string) => {
    setKeywords(keywords.filter((k) => k.id !== id))
  }

  const toggleKeyword = (id: string) => {
    setKeywords(keywords.map((k) => (k.id === id ? { ...k, active: !k.active } : k)))
  }

  const allSelected = keywords.length > 0 && keywords.every((k) => k.active)
  const activeCount = keywords.filter((k) => k.active).length

  const toggleAll = () => {
    setKeywords(keywords.map((k) => ({ ...k, active: !allSelected })))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") addKeyword()
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <h2 className="text-[15px] font-semibold text-foreground mb-3">
          {"키워드 관리"}
        </h2>
        <div className="flex gap-2">
          <Input
            placeholder="키워드를 입력하세요"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            onKeyDown={handleKeyPress}
            className="flex-1 h-10 rounded-xl border-border bg-secondary/50 text-[13px] placeholder:text-muted-foreground/60 focus-visible:ring-[#3182f6] focus-visible:ring-offset-0"
          />
          <Button
            onClick={addKeyword}
            disabled={!newKeyword.trim()}
            className="h-10 rounded-xl bg-[#3182f6] hover:bg-[#1b6ef3] text-white text-[13px] px-4 shadow-none"
          >
            <Plus className="mr-1 h-4 w-4" />
            {"추가"}
          </Button>
        </div>
      </div>

      <div className="rounded-2xl bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[13px] font-medium text-foreground">
              {"등록된 키워드"}
            </span>
            <span className="text-[12px] text-muted-foreground">
              {activeCount}{"/"}{keywords.length}
            </span>
          </div>
          {keywords.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="text-[12px] text-[#3182f6] font-medium hover:underline"
            >
              {allSelected ? "전체 해제" : "전체 선택"}
            </button>
          )}
        </div>

        {keywords.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[13px] text-muted-foreground">{"등록된 키워드가 없습니다."}</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {keywords.map((keyword) => (
              <button
                key={keyword.id}
                type="button"
                onClick={() => toggleKeyword(keyword.id)}
                className={`group inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-all cursor-pointer ${
                  keyword.active
                    ? "bg-[#3182f6]/10 text-[#3182f6]"
                    : "bg-secondary text-muted-foreground/60 line-through"
                }`}
              >
                <span>{keyword.text}</span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation()
                    removeKeyword(keyword.id)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.stopPropagation()
                      removeKeyword(keyword.id)
                    }
                  }}
                  className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive"
                >
                  <X className="h-2.5 w-2.5" />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium text-muted-foreground">{"추출 건수"}</span>
              <Select value={newsCount.toString()} onValueChange={(v) => setNewsCount(Number.parseInt(v))}>
                <SelectTrigger className="w-20 h-9 rounded-xl text-[13px] border-border bg-secondary/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {[5, 10, 15, 20, 25, 30].map((n) => (
                    <SelectItem key={n} value={n.toString()} className="text-[13px]">
                      {n}{"건"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium text-muted-foreground">{"검색 기간"}</span>
              <Select value={searchTime.toString()} onValueChange={(v) => setSearchTime(Number.parseInt(v))}>
                <SelectTrigger className="w-24 h-9 rounded-xl text-[13px] border-border bg-secondary/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {[4, 8, 12, 16, 20, 24, 36, 48].map((h) => (
                    <SelectItem key={h} value={h.toString()} className="text-[13px]">
                      {h}{"시간"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={onSearch}
            disabled={isLoading || activeCount === 0}
            className="w-full h-12 rounded-xl bg-[#3182f6] hover:bg-[#1b6ef3] text-white text-[14px] font-semibold shadow-none transition-colors"
          >
            {isLoading ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                {"뉴스 검색 중..."}
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                {"뉴스 검색 시작"}
              </>
            )}
          </Button>

          {activeCount === 0 && (
            <p className="text-center text-[12px] text-destructive">{"검색하려면 최소 1개의 키워드를 활성화하세요."}</p>
          )}
        </div>
      </div>
    </div>
  )
}
