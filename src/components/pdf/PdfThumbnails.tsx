type Thumbnail = {
  pageNumber: number;
  src: string;
};

type PdfThumbnailsProps = {
  thumbnails: Thumbnail[];
  selectedPages: Set<number>;
  onTogglePage: (page: number) => void;
};

export default function PdfThumbnails({ thumbnails, selectedPages, onTogglePage }: PdfThumbnailsProps) {
  if (thumbnails.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {thumbnails.map((thumbnail) => {
        const isSelected = selectedPages.has(thumbnail.pageNumber);
        return (
          <button
            key={thumbnail.pageNumber}
            type="button"
            onClick={() => onTogglePage(thumbnail.pageNumber)}
            className={`group overflow-hidden rounded-3xl border p-3 text-left transition duration-200 ${
              isSelected
                ? "border-blue-600 bg-blue-50 shadow-sm"
                : "border-slate-200 bg-white hover:border-blue-500 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-500"
            }`}
            aria-pressed={isSelected}
            aria-label={`Toggle page ${thumbnail.pageNumber}`}
          >
            <div className="overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbnail.src}
                alt={`PDF page ${thumbnail.pageNumber}`}
                className="h-44 w-full object-contain"
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-sm font-medium text-slate-900 dark:text-slate-100">
              <span>Page {thumbnail.pageNumber}</span>
              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {isSelected ? "Selected" : "Tap to select"}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
