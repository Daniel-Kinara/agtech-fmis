"use client"

import React, { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Store } from "lucide-react"
import { listAssetForSale } from "@/services/marketplace"

interface ListAssetModalProps {
  isOpen: boolean
  onClose: () => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  asset: any
  onSuccess: () => void
}

export function ListAssetModal({ isOpen, onClose, asset, onSuccess }: ListAssetModalProps) {
  const [price, setPrice] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const closeModal = () => {
    setError(null)
    onClose()
  }

  const handleListing = async () => {
    const parsedPrice = Number(price)
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Enter an asking price greater than zero.")
      return
    }

    try {
      setLoading(true)
      setError(null)
      const { error } = await listAssetForSale(
        asset.id,
        `${asset.species} (Tag: ${asset.tag_number})`,
        parsedPrice,
        'livestock',
        "1 Head" // Standard quantity for livestock
      )

      if (error) throw error
      onSuccess()
      setPrice("")
      closeModal()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the listing. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) closeModal() }}>
      <DialogContent className="sm:max-w-[425px] border-border bg-card text-card-foreground">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Store className="h-5 w-5 text-primary" />
            Marketplace Listing
          </DialogTitle>
          <DialogDescription>
            Enlist Tag {asset?.tag_number} for sale. This will make it visible to buyers in the marketplace.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="price">Asking Price (Ksh)</Label>
            <Input
              id="price"
              type="number"
              min="1"
              step="1"
              placeholder="e.g. 45000"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value)
                setError(null)
              }}
              className="col-span-3 bg-background font-mono font-bold text-primary"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">{error}</p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={closeModal} disabled={loading}>Cancel</Button>
          <Button 
            onClick={handleListing} 
            disabled={loading || !price}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Confirm Listing
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
