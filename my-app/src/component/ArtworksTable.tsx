import React, { useState } from "react";
import { DataTable, type DataTableStateEvent } from "primereact/datatable";
import { Column } from "primereact/column";

export interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string | null;
  date_start: number;
  date_end: number;
}

interface ArtworksTableProps {
  artworks: Artwork[];
  loading: boolean;
  selection: Artwork[];
  onSelectionChange: (e: { value: Artwork[] }) => void;
  currentPage: number;
  onPageChange: (event: DataTableStateEvent) => void;
  pageSize: number;
  totalRecords: number;
  onSelectNRows: (count: number) => void;
}

const ArtworksTable: React.FC<ArtworksTableProps> = ({
  artworks,
  loading,
  selection,
  onSelectionChange,
  currentPage,
  onPageChange,
  pageSize,
  totalRecords,
  onSelectNRows,
}) => {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [countInput, setCountInput] = useState<string>("");

  const titleHeader = (
    <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
      <button
        type="button"
        aria-label="Select rows"
        onClick={(e) => { e.stopPropagation(); setMenuOpen((o) => !o); }}
        style={{
          width: 22,
          height: 22,
          border: "1px solid #444",
          borderRadius: 4,
          background: "#fff",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 0,
          lineHeight: 1,
          cursor: "pointer",
        }}
      >
        {/* down-facing caret */}
        <span style={{ transform: "translateY(-1px)", fontSize: 12 }}>v</span>
      </button>
      <span>Title</span>
      {menuOpen && (
        <div
          style={{
            position: "absolute",
            top: "110%",
            left: 0,
            background: "#fff",
            border: "1px solid #444",
            borderRadius: 6,
            boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
            padding: 8,
            zIndex: 5,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const n = parseInt(countInput, 10);
              if (!Number.isFinite(n) || n <= 0) return;
              onSelectNRows(n);
              setMenuOpen(false);
            }}
          >
            <input
              type="number"
              min={1}
              value={countInput}
              onChange={(e) => setCountInput(e.target.value)}
              placeholder="Rows to select"
              style={{ padding: 6, width: 140, marginRight: 6, border: "1px solid #444", borderRadius: 4 }}
            />
            <button type="submit" style={{ padding: "6px 10px", border: "1px solid #444", borderRadius: 4, background: "#fff" }}>apply</button>
          </form>
        </div>
      )}
    </div>
  );
  return (
    <DataTable
      value={artworks}
      loading={loading}
      paginator
      first={(currentPage - 1) * pageSize}
      rows={pageSize}
      totalRecords={totalRecords}
      lazy
      onPage={onPageChange}
      selection={selection}
      onSelectionChange={onSelectionChange}
      selectionMode="multiple"
      dataKey="id"
      emptyMessage="No artworks found."
    >
      <Column selectionMode="multiple" style={{ width: "3em" }} />
      <Column field="title" header={titleHeader} />
      <Column field="place_of_origin" header="Place of Origin" />
      <Column field="artist_display" header="Artist Display" />
      <Column field="inscriptions" header="Inscriptions" />
      <Column field="date_start" header="Date Start" />
      <Column field="date_end" header="Date End" />
    </DataTable>
  );
};

export default ArtworksTable;