import { supabase } from "@/lib/supabase"

export const listAssetForSale = async (
  assetId: string,
  assetName: string,
  price: number,
  type: "livestock" | "crops",
  quantity: string
) => {
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Enter a valid asking price greater than zero.")
  }

  const { data: asset, error: lookupError } = await supabase
    .from(type)
    .select("market_status")
    .eq("id", assetId)
    .single()

  if (lookupError) throw lookupError
  if (asset.market_status === "listed") {
    throw new Error("This asset is already listed for sale.")
  }

  const { data: updatedAssets, error: updateError } = await supabase
    .from(type)
    .update({ market_status: "listed" })
    .eq("id", assetId)
    .select("id")

  if (updateError) throw updateError
  if (!updatedAssets?.length) {
    throw new Error("The asset could not be updated. Check that it still exists and is available.")
  }

  const { error: insertError } = await supabase.from("marketplace_listings").insert({
    asset_id: assetId,
    asset_name: assetName,
    asset_type: type,
    price_ksh: price,
    quantity,
    status: "active",
    location: "Nairobi, Kenya",
  })

  if (insertError) {
    const { error: rollbackError } = await supabase
      .from(type)
      .update({ market_status: asset.market_status })
      .eq("id", assetId)
      .eq("market_status", "listed")

    if (rollbackError) {
      throw new Error(
        `Listing failed and the inventory status could not be restored: ${rollbackError.message}`
      )
    }

    throw insertError
  }

  return { error: null }
}
