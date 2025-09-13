const paginate = (page = 1, pageSize = 10, maxPageSize = 50) => {
  const normalizedPage = Math.max(1, parseInt(page) || 1);
  const normalizedPageSize = Math.min(maxPageSize, Math.max(1, parseInt(pageSize) || 10));
  const skip = (normalizedPage - 1) * normalizedPageSize;

  return {
    page: normalizedPage,
    pageSize: normalizedPageSize,
    skip
  };
};

const paginateResults = (items, total, page, pageSize) => ({
  items,
  pagination: {
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
    hasNext: page * pageSize < total,
    hasPrev: page > 1
  }
});

module.exports = {
  paginate,
  paginateResults
};