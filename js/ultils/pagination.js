/**
 * Paginates an array of items.
 *
 * @param {Array} items - The array of items to paginate.
 * @param {number} [page=1] - The current page number.
 * @param {number} [perPage=10] - The number of items per page.
 * @returns {object} - An object containing pagination information and the paginated data.
 */
export function paginate(items, page = 1, perPage = 10) {
  const offset = perPage * (page - 1);
  const totalPages = Math.ceil(items.length / perPage);
  const paginatedItems = items.slice(offset, perPage * page);

  return {
    page: page, // Current page number
    perPage: perPage, // Number of items per page
    prePage: page - 1 ? page - 1 : null, // Previous page number or null if on the first page
    nextPage: totalPages > page ? page + 1 : null, // Next page number or null if on the last page
    total: items.length, // Total number of items
    totalPages: totalPages, // Total number of pages
    data: paginatedItems, // The items for the current page
  };
}
