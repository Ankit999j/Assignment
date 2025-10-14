import { useEffect, useState } from 'react'
import type { Artwork } from './component/ArtworksTable'
import { type DataTableStateEvent } from 'primereact/datatable'
import './App.css'
import ArtworksTable from './component/ArtworksTable'
function App() {

  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [selection, setSelection] = useState<Artwork[]>([])
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [totalRecords, setTotalRecords] = useState<number>(0)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const pageSize = 10
  // no local input in App; header menu handles input

  useEffect(() => {
    let isCancelled = false
    async function load() {
      setLoading(true)
      try {
        const res = await fetch(`https://api.artic.edu/api/v1/artworks?page=${currentPage}`)
        const json = await res.json()
        if (isCancelled) return
        const rows: Artwork[] = (json.data ?? []).map((item: any) => ({
          id: item.id,
          title: item.title,
          place_of_origin: item.place_of_origin,
          artist_display: item.artist_display,
          inscriptions: item.inscriptions ?? null,
          date_start: item.date_start,
          date_end: item.date_end,
        }))
        setArtworks(rows)
        setTotalRecords(json.pagination?.total ?? 0)
        // rebuild selection for current page based on persisted selectedIds
        setSelection(rows.filter(r => selectedIds.has(r.id)))
      } catch (e) {
        console.error(e)
        setArtworks([])
      } finally {
        if (!isCancelled) setLoading(false)
      }
    }
    load()
    return () => { isCancelled = true }
  }, [currentPage])

  const handlePageChange = (event: DataTableStateEvent) => {
    // PrimeReact pages are 0-based; component expects 1-based
    const nextPage = (event.page ?? 0) + 1
    setCurrentPage(nextPage)
  }

  const handleSelectionChange = (e: { value: Artwork[] }) => {
    const nextSelection = e.value
    setSelection(nextSelection)
    // persist ids without storing all rows across pages
    const nextIds = new Set<number>(selectedIds)
    // add newly selected ids from current page
    nextSelection.forEach(row => nextIds.add(row.id))
    // also remove ids that were on current page but now unselected
    artworks.forEach(row => { if (!nextSelection.some(s => s.id === row.id)) nextIds.delete(row.id) })
    setSelectedIds(nextIds)
  }

  const applySelectNRows = async (count: number) => {
    // Select count rows starting from the current page and spanning next pages
    const collectedIds: number[] = []
    let page = currentPage
    const maxPages = Math.max(1, Math.ceil(totalRecords / pageSize))

    // helper to map API page
    async function fetchPage(p: number): Promise<Artwork[]> {
      const res = await fetch(`https://api.artic.edu/api/v1/artworks?page=${p}`)
      const json = await res.json()
      return (json.data ?? []).map((item: any) => ({
        id: item.id,
        title: item.title,
        place_of_origin: item.place_of_origin,
        artist_display: item.artist_display,
        inscriptions: item.inscriptions ?? null,
        date_start: item.date_start,
        date_end: item.date_end,
      }))
    }

    // include current page data we already have
    let rows = artworks
    while (collectedIds.length < count && page <= maxPages) {
      if (page !== currentPage) {
        try {
          rows = await fetchPage(page)
        } catch {
          break
        }
      }
      for (let i = 0; i < rows.length && collectedIds.length < count; i++) {
        collectedIds.push(rows[i].id)
      }
      page += 1
    }

    const nextIds = new Set<number>(collectedIds)
    setSelectedIds(nextIds)
    // reflect selection on the current page view
    setSelection(artworks.filter(r => nextIds.has(r.id)))
  }

  return (
    <>
      <ArtworksTable
        artworks={artworks}
        loading={loading}
        selection={selection}
        onSelectionChange={handleSelectionChange}
        currentPage={currentPage}
        onPageChange={handlePageChange}
        pageSize={pageSize}
        totalRecords={totalRecords}
        onSelectNRows={applySelectNRows}
      />
    </>
  )
}

export default App
