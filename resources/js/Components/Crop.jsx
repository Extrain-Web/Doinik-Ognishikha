/** The marked part of an uploaded page. */
export default function Crop({ sheet, region, small = false, className = '' }) {
    return (
        <svg viewBox={`0 0 ${region.w} ${region.h}`} className={className} aria-hidden="true">
            {/* The inner svg cuts off the neighbours when the outer one has another shape */}
            <svg width={region.w} height={region.h} viewBox={`${region.x} ${region.y} ${region.w} ${region.h}`}>
                <image href={small ? sheet.thumb : sheet.image} width={sheet.w} height={sheet.h} preserveAspectRatio="none" />
            </svg>
        </svg>
    );
}

/** All parts of a story in reading order, from any one of them: [{ sheet, region }]. */
export function storyParts(sheets, id) {
    const all = new Map(sheets.flatMap((sheet) => sheet.regions.map((region) => [region.id, { sheet, region }])));
    let first = all.get(id);
    for (let i = 0; first?.region.previous && all.has(first.region.previous) && i < 50; i++) first = all.get(first.region.previous);
    const parts = [];
    for (let part = first; part && parts.length < 50; part = all.get(part.region.next)) parts.push(part);
    return parts;
}
