export const PaginationComponent = {
    update(elements, { total, current, limit, count }) {
        const first = total > 0 ? (current - 1) * limit + 1 : 0;
        const last = first + count - 1;
        
        elements.totalRecord.innerHTML = total;
        elements.paginationInfo.textContent = `${first} - ${last} bản ghi`;
        elements.prevButton.style.opacity = current > 1 ? 1 : 0.5;
        elements.nextButton.style.opacity = last < total ? 1 : 0.5;
    }
};