import { type NextRequest, NextResponse } from "next/server"

export const maxDuration = 300
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const { keywords, newsCount = 20, time = 24 } = await request.json()

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return NextResponse.json({
        success: false,
        error: "키워드가 없습니다.",
        news: [],
        total: 0,
        keywords: [],
        timestamp: new Date().toISOString(),
      })
    }

    const MISO_URL = process.env.MISO_WORKFLOW_URL
    const MISO_KEY = process.env.MISO_API_KEY

    if (!MISO_URL || !MISO_KEY) {
      return NextResponse.json({
        success: false,
        error: "환경 변수가 설정되지 않았습니다.",
        news: [],
        total: 0,
        keywords,
        timestamp: new Date().toISOString(),
      })
    }

    // API 가이드에 따른 엔드포인트
    const endpoint = MISO_URL.replace(/\/+$/, "") + "/workflows/run"

    // inputs 구성: 워크플로우에서 정의된 변수명에 맞춤
    const query = keywords.join(", ")
    const numberVal = typeof newsCount === "number" ? newsCount : parseInt(String(newsCount), 10) || 20
    const timeVal = typeof time === "number" ? time : parseInt(String(time), 10) || 24

    // API 가이드에 따른 요청 바디
    const requestPayload = {
      inputs: {
        query,
        number: numberVal,
        time: timeVal,
      },
      mode: "blocking",
      user: "gs-er-news",
    }

    console.log(`[news] POST ${endpoint}`)
    console.log(`[news] inputs: query=${query.length}chars, number=${numberVal}, time=${timeVal}`)

    // Miso 워크플로우 실행 API 호출
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 180000) // 3분 타임아웃

    const misoResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${MISO_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestPayload),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!misoResponse.ok) {
      const errText = await misoResponse.text().catch(() => "")
      console.error(`[news] Miso HTTP ${misoResponse.status}: ${errText.slice(0, 300)}`)
      return NextResponse.json({
        success: false,
        error: `Miso API 오류 (${misoResponse.status})`,
        news: [],
        total: 0,
        keywords,
        timestamp: new Date().toISOString(),
      })
    }

    // blocking 모드 응답: CompletionResponse
    const result = await misoResponse.json()
    const workflowData = result.data || result

    console.log(`[news] status=${workflowData.status}, elapsed=${workflowData.elapsed_time}s, steps=${workflowData.total_steps}, tokens=${workflowData.total_tokens}`)

    if (workflowData.status === "failed") {
      console.error(`[news] Workflow failed: ${workflowData.error}`)
      return NextResponse.json({
        success: false,
        error: "워크플로우 실행 실패",
        news: [],
        total: 0,
        keywords,
        timestamp: new Date().toISOString(),
      })
    }

    // outputs에서 뉴스 데이터 추출
    const outputs = workflowData.outputs || {}
    const outputKeys = Object.keys(outputs)
    console.log(`[news] output keys: ${JSON.stringify(outputKeys)}`)

    // 출력 변수 찾기 (RESULT, RESULT2 등)
    let rawData: string | null = null
    for (const key of outputKeys) {
      if (outputs[key] !== null && outputs[key] !== undefined) {
        rawData = typeof outputs[key] === "string" ? outputs[key] : JSON.stringify(outputs[key])
        console.log(`[news] using output key "${key}", length=${rawData.length}`)
        break
      }
    }

    if (!rawData || rawData.trim() === "" || rawData.trim() === "[]") {
      console.log(`[news] No results from workflow`)
      return NextResponse.json({
        success: true,
        news: [],
        total: 0,
        keywords,
        timestamp: new Date().toISOString(),
      })
    }

    // JSON 파싱
    let newsArray: any[] = []
    try {
      const parsed = JSON.parse(rawData)
      newsArray = Array.isArray(parsed) ? parsed : [parsed]
    } catch {
      console.error(`[news] Failed to parse output`)
      return NextResponse.json({
        success: true,
        news: [],
        total: 0,
        keywords,
        timestamp: new Date().toISOString(),
      })
    }

    console.log(`[news] parsed ${newsArray.length} items`)

    // 프론트엔드 형식으로 변환
    const transformedNews = newsArray
      .sort((a: any, b: any) => (b.score || 0) - (a.score || 0))
      .slice(0, numberVal)
      .map((item: any, index: number) => ({
        id: `miso-${index}`,
        title: item.title || item["제목"] || "",
        summary: item.summary || item.content || item.description || item["내용"] || "",
        url: item.link || item.url || item["링크"] || "#",
        publishedAt: item.pub_date || item.publishedAt || item.date || item["날짜"] || "",
        source: item.press || item.source || item["언론사"] || item["출처"] || "",
        selected: false,
        keywords,
        score: item.score || item["점수"] || 0,
        category: item.category || item["카테고리"] || "",
        press: item.press || item["언론사"] || "",
      }))

    return NextResponse.json({
      success: true,
      news: transformedNews,
      total: transformedNews.length,
      keywords,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error("[news] Request timed out")
      return NextResponse.json({
        success: false,
        error: "요청 시간이 초과되었습니다.",
        news: [],
        total: 0,
        keywords: [],
        timestamp: new Date().toISOString(),
      })
    }
    console.error("[news] Error:", error)
    return NextResponse.json({
      success: false,
      error: "서버 오류가 발생했습니다.",
      news: [],
      total: 0,
      keywords: [],
      timestamp: new Date().toISOString(),
    })
  }
}
