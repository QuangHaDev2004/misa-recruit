// Khởi tạo instance Notyf với cấu hình mặc định
const notyf = new Notyf({
    duration: 3000,
    position: { x: 'right', y: 'bottom' },
    ripple: true,
    types: [
        {
            type: 'success',
            background: '#2ecc71',
            icon: { className: 'fa-solid fa-check', tagName: 'i', color: 'white' }
        },
        {
            type: 'error',
            background: '#e74c3c',
            icon: { className: 'fa-solid fa-xmark', tagName: 'i', color: 'white' }
        }
    ]
});

export const Toast = {
    success(message) {
        notyf.success(message);
    },
    error(message) {
        notyf.error(message);
    }
};