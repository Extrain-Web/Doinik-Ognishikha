/** Western digits to Bangla digits: 2026 → ২০২৬ */
export function bn(value) {
    return String(value).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
}
