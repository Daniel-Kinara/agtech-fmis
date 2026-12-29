import { NextResponse } from "next/server"

export const revalidate = 3600

type HdxResource = {
  name?: string
  format?: string
  url?: string
  download_url?: string
}

type HdxPackage = {
  resources?: HdxResource[]
  metadata_modified?: string
}

type HdxPackageResponse = {
  success?: boolean
  result?: HdxPackage
}

export type MarketPrice = {
  date: string
  county: string | null
  subCounty: string | null
  market: string
  commodity: string
  unit: string
  price: number
  currency: string
  priceType: string
}

function parseCsv(text: string) {
  const rows: string[][] = []
  let row: string[] = []
  let value = ""
  let quoted = false

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        value += '"'
        index += 1
      } else {
        quoted = !quoted
      }
      continue
    }

    if (!quoted && character === ",") {
      row.push(value)
      value = ""
      continue
    }

    if (!quoted && (character === "\n" || character === "\r")) {
      if (character === "\r" && text[index + 1] === "\n") index += 1
      row.push(value)
      if (row.some((cell) => cell.trim() !== "")) rows.push(row)
      row = []
      value = ""
      continue
    }

    value += character
  }

  if (value || row.length > 0) {
    row.push(value)
    rows.push(row)
  }

  return rows
}

function firstValue(record: Record<string, string>, ...names: string[]) {
  for (const name of names) {
    const value = record[name]?.trim()
    if (value) return value
  }
  return ""
}

function createLatestMarketPrices(csv: string) {
  const rows = parseCsv(csv)
  const headers = rows[0]?.map((header, index) =>
    (index === 0 ? header.replace(/^\uFEFF/, "") : header).trim().toLowerCase()
  ) || []
  const latestByMarketAndCommodity = new Map<string, MarketPrice>()
  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - 24)

  for (const cells of rows.slice(1)) {
    const record = Object.fromEntries(headers.map((header, index) => [header, cells[index] || ""]))
    const date = firstValue(record, "date", "reference_period_start")
    const market = firstValue(record, "market", "market_name")
    const commodity = firstValue(record, "commodity", "commodity_name")
    const unit = firstValue(record, "unit")
    const currency = firstValue(record, "currency", "currency_code")
    const rawPrice = firstValue(record, "price")
    const price = Number(rawPrice.replaceAll(",", ""))
    const parsedDate = new Date(date)

    if (!date || !market || !commodity || !unit || !currency || !rawPrice || !Number.isFinite(price) || Number.isNaN(parsedDate.getTime())) continue
    if (parsedDate < cutoff || parsedDate > new Date()) continue

    const priceType = firstValue(record, "pricetype", "price_type") || "Market"
    const row: MarketPrice = {
      date: date.slice(0, 10),
      county: firstValue(record, "admin1", "admin1_name", "adm1") || null,
      subCounty: firstValue(record, "admin2", "admin2_name", "adm2") || null,
      market,
      commodity,
      unit,
      price,
      currency,
      priceType,
    }
    const key = [row.commodity, row.market, row.priceType, row.unit, row.currency].join("\u0000")
    const previous = latestByMarketAndCommodity.get(key)
    if (!previous || row.date > previous.date) latestByMarketAndCommodity.set(key, row)
  }

  return [...latestByMarketAndCommodity.values()].sort((a, b) =>
    a.commodity.localeCompare(b.commodity) || a.market.localeCompare(b.market)
  )
}

export async function GET() {
  try {
    const metadataResponse = await fetch(
      "https://data.humdata.org/api/3/action/package_show?id=wfp-food-prices-for-kenya",
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(15_000) }
    )
    if (!metadataResponse.ok) throw new Error("HDX dataset metadata is unavailable.")

    const metadata = (await metadataResponse.json()) as HdxPackageResponse
    const dataset = metadata.result
    if (!metadata.success || !dataset?.resources) throw new Error("The Kenya market-price dataset could not be found.")

    const resource = dataset.resources.find((item) =>
      item.name?.toLowerCase().includes("wfp_food_prices_ken") && item.format?.toLowerCase() === "csv"
    )
    const downloadUrl = resource?.download_url || resource?.url
    if (!downloadUrl) throw new Error("The Kenya market-price CSV is unavailable.")

    const parsedDownloadUrl = new URL(downloadUrl)
    if (parsedDownloadUrl.hostname !== "data.humdata.org" || parsedDownloadUrl.protocol !== "https:") {
      throw new Error("The dataset provided an invalid download location.")
    }

    const csvResponse = await fetch(parsedDownloadUrl, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(30_000),
      headers: { Accept: "text/csv,text/plain;q=0.9,*/*;q=0.5" },
    })
    if (!csvResponse.ok) throw new Error("The latest Kenya market-price file could not be downloaded.")

    const prices = createLatestMarketPrices(await csvResponse.text())
    return NextResponse.json(
      {
        source: "World Food Programme via Humanitarian Data Exchange",
        sourceUrl: "https://data.humdata.org/dataset/wfp-food-prices-for-kenya",
        datasetUpdatedAt: dataset.metadata_modified || null,
        retrievedAt: new Date().toISOString(),
        prices,
      },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=1800" } }
    )
  } catch (error) {
    console.error("Market price feed error:", error)
    return NextResponse.json(
      { error: "Kenya market prices are temporarily unavailable. Please try again later." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    )
  }
}
