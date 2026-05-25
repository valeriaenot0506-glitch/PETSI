// js/admin.js
let editingProductId = null;

async function checkAdminAccess() {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
        document.getElementById('notAdminMsg').style.display = 'block';
        document.getElementById('adminContent').style.display = 'none';
        return false;
    }
    document.getElementById('notAdminMsg').style.display = 'none';
    document.getElementById('adminContent').style.display = 'block';
    return true;
}

function showAdminSection(section) {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('productsSection').style.display = 'none';
    document.getElementById('addProductSection').style.display = 'none';
    document.getElementById('ordersSection').style.display = 'none';
    document.getElementById('usersSection').style.display = 'none';
    document.querySelectorAll('.admin-sidebar a').forEach(a => a.classList.remove('active'));
    
    if (section === 'dashboard') {
        document.getElementById('dashboardSection').style.display = 'block';
        document.getElementById('navDashboard').classList.add('active');
        renderDashboard();
    } else if (section === 'products') {
        document.getElementById('productsSection').style.display = 'block';
        document.getElementById('navProducts').classList.add('active');
        renderProductsTable();
    } else if (section === 'addProduct') {
        document.getElementById('addProductSection').style.display = 'block';
        document.getElementById('navAddProduct').classList.add('active');
    } else if (section === 'orders') {
        document.getElementById('ordersSection').style.display = 'block';
        document.getElementById('navOrders').classList.add('active');
        renderOrdersTable();
    } else if (section === 'users') {
        document.getElementById('usersSection').style.display = 'block';
        document.getElementById('navUsers').classList.add('active');
        renderUsersTable();
    }
}

async function renderDashboard() {
    try {
        const stats = await getStatsFromDB();
        document.getElementById('statsGrid').innerHTML = `
            <div class="stat-card"><h3>📦 Товаров</h3><div class="value">${stats.productsCount}</div></div>
            <div class="stat-card"><h3>💰 Выручка</h3><div class="value">${stats.totalRevenue.toLocaleString()} ₽</div></div>
            <div class="stat-card"><h3>📋 Заказов</h3><div class="value">${stats.ordersCount}</div></div>
            <div class="stat-card"><h3>👥 Пользователей</h3><div class="value">${stats.usersCount}</div></div>
        `;
    } catch(e) { console.error(e); }
}

async function renderProductsTable() {
    try {
        const products = await getProducts();
        let html = '<table style="width:100%;border-collapse:collapse;"><thead><tr><th>ID</th><th>Изобр.</th><th>Название</th><th>Цена</th><th>Остаток</th><th>Тип</th><th>Действия</th></tr></thead><tbody>';
        for (const p of products) {
            const imgHtml = p.imageUrl ? `<img src="${p.imageUrl}" style="width:50px;height:50px;object-fit:cover;border-radius:8px;">` : '🐾';
            html += `<tr>
                <td>${p.id.slice(-6)}</td>
                <td>${imgHtml}</td>
                <td>${escapeHtml(p.name)}</td>
                <td>${p.price.toLocaleString()} ₽</td>
                <td>${p.stock}</td>
                <td>${p.petType}</td>
                <td><button class="btn-edit" onclick="openEditModal('${p.id}')">✏️</button> <button class="btn-delete" onclick="deleteProductHandler('${p.id}')">🗑️</button></td>
            </tr>`;
        }
        html += '</tbody></table>';
        document.getElementById('productsList').innerHTML = html;
    } catch(e) { console.error(e); }
}

function openEditModal(id) {
    editingProductId = id;
    loadProductToEdit(id);
    document.getElementById('editProductModal').classList.add('active');
}

function closeEditModal() {
    document.getElementById('editProductModal').classList.remove('active');
    editingProductId = null;
}

async function loadProductToEdit(id) {
    try {
        const p = await getProductById(id);
        if (!p) return;
        document.getElementById('editProductName').value = p.name;
        document.getElementById('editProductPrice').value = p.price;
        document.getElementById('editProductStock').value = p.stock;
        document.getElementById('editProductPetType').value = p.petType;
        document.getElementById('editProductBrand').value = p.brand || '';
        document.getElementById('editProductImage').value = p.imageUrl || '';
        document.getElementById('editProductDescription').value = p.description || '';
        document.getElementById('editProductIsPopular').value = p.isPopular ? 'true' : 'false';
        const preview = document.getElementById('editImagePreview');
        if (preview) preview.innerHTML = p.imageUrl ? `<img src="${p.imageUrl}" style="width:100%;height:100%;object-fit:cover;">` : '<span>🖼️</span>';
    } catch(e) { console.error(e); }
}

async function saveEditedProduct() {
    if (!editingProductId) return;
    try {
        await updateProduct(editingProductId, {
            name: document.getElementById('editProductName').value,
            price: parseInt(document.getElementById('editProductPrice').value),
            stock: parseInt(document.getElementById('editProductStock').value),
            petType: document.getElementById('editProductPetType').value,
            brand: document.getElementById('editProductBrand').value,
            imageUrl: document.getElementById('editProductImage').value || null,
            description: document.getElementById('editProductDescription').value,
            isPopular: document.getElementById('editProductIsPopular').value === 'true'
        });
        closeEditModal();
        renderProductsTable();
        renderDashboard();
        alert('Товар обновлён');
    } catch(e) { console.error(e); alert('Ошибка'); }
}

async function addProductToFirestore() {
    try {
        const name = document.getElementById('productName').value;
        const price = parseInt(document.getElementById('productPrice').value);
        const stock = parseInt(document.getElementById('productStock').value);
        const petType = document.getElementById('productPetType').value;
        const brand = document.getElementById('productBrand').value;
        const imageUrl = document.getElementById('productImage').value || null;
        const description = document.getElementById('productDescription').value;
        const isPopular = document.getElementById('productIsPopular').value === 'true';
        
        if (!name || !price) {
            alert('Заполните название и цену!');
            return;
        }
        
        const newProduct = {
            name: name,
            price: price,
            oldPrice: null,
            stock: stock,
            petType: petType,
            brand: brand || '',
            imageUrl: imageUrl,
            description: description || '',
            isPopular: isPopular,
            isActive: true,
            rating: 0,
            reviewsCount: 0
        };
        
        await addProductToDB(newProduct);
        alert('Товар добавлен!');
        
        document.getElementById('productName').value = '';
        document.getElementById('productPrice').value = '';
        document.getElementById('productStock').value = '';
        document.getElementById('productBrand').value = '';
        document.getElementById('productImage').value = '';
        document.getElementById('productDescription').value = '';
        
        renderProductsTable();
        renderDashboard();
        showAdminSection('products');
    } catch(e) {
        console.error(e);
        alert('Ошибка при добавлении');
    }
}

async function deleteProductHandler(id) {
    if (confirm('Удалить товар?')) {
        try {
            await deleteProductFromDB(id);
            renderProductsTable();
            renderDashboard();
            alert('Товар удалён');
        } catch(e) { console.error(e); alert('Ошибка'); }
    }
}

async function renderOrdersTable() {
    try {
        const orders = await getAllOrdersFromDB();
        if (!orders.length) {
            document.getElementById('ordersList').innerHTML = '<p style="text-align:center;padding:2rem;">Нет заказов</p>';
            return;
        }
        let html = '<table style="width:100%;border-collapse:collapse;"><thead><tr><th>№</th><th>Дата</th><th>Клиент</th><th>Сумма</th><th>Статус</th><th>Действия</th></tr></thead><tbody>';
        for (const o of orders) {
            html += `<tr>
                <td>#${o.id.slice(-6)}</td>
                <td>${new Date(o.createdAt).toLocaleString()}</td>
                <td>${escapeHtml(o.fullName)}</td>
                <td>${o.total.toLocaleString()} ₽</td>
                <td><select onchange="updateOrderStatusHandler('${o.id}', this.value)">
                    <option value="new" ${o.status === 'new' ? 'selected' : ''}>🆕 Новый</option>
                    <option value="paid" ${o.status === 'paid' ? 'selected' : ''}>💳 Оплачен</option>
                    <option value="shipped" ${o.status === 'shipped' ? 'selected' : ''}>🚚 Доставка</option>
                    <option value="completed" ${o.status === 'completed' ? 'selected' : ''}>✅ Выполнен</option>
                    <option value="cancelled" ${o.status === 'cancelled' ? 'selected' : ''}>❌ Отменён</option>
                </select></td>
                <td><button class="btn-delete" onclick="deleteOrderHandler('${o.id}')">🗑️</button></td>
            </tr>`;
        }
        html += '</tbody></table>';
        document.getElementById('ordersList').innerHTML = html;
    } catch(e) { console.error(e); }
}

async function updateOrderStatusHandler(id, status) {
    try {
        await updateOrderStatusInDB(id, status);
        renderOrdersTable();
        renderDashboard();
        alert('Статус обновлён');
    } catch(e) { console.error(e); alert('Ошибка'); }
}

async function deleteOrderHandler(id) {
    if (confirm('Удалить заказ?')) {
        try {
            await deleteOrderFromDB(id);
            renderOrdersTable();
            renderDashboard();
            alert('Заказ удалён');
        } catch(e) { console.error(e); alert('Ошибка'); }
    }
}

async function renderUsersTable() {
    try {
        const users = await getUsersFromDB();
        let html = '<table style="width:100%;border-collapse:collapse;"><thead><tr><th>ID</th><th>Имя</th><th>Email</th><th>Телефон</th><th>Роль</th><th>Действия</th></tr></thead><tbody>';
        for (const u of users) {
            html += `<tr>
                <td>${u.id.slice(-6)}</td>
                <td>${escapeHtml(u.name || '-')}</td>
                <td>${escapeHtml(u.email)}</td>
                <td>${escapeHtml(u.phone || '-')}</td>
                <td>${u.role === 'admin' ? '👑 Админ' : '👤 Пользователь'}</td>
                <td>${u.role !== 'admin' ? `<button class="btn-delete" onclick="deleteUserHandler('${u.id}')">🗑️</button>` : '-'}</td>
            </tr>`;
        }
        html += '</tbody></table>';
        document.getElementById('usersList').innerHTML = html;
    } catch(e) { console.error(e); }
}

async function deleteUserHandler(id) {
    if (confirm('Удалить пользователя?')) {
        try {
            await deleteUserFromDB(id);
            renderUsersTable();
            renderDashboard();
            alert('Пользователь удалён');
        } catch(e) { console.error(e); alert('Ошибка'); }
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

window.showAdminSection = showAdminSection;
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.saveEditedProduct = saveEditedProduct;
window.addProduct = addProductToFirestore;
window.deleteProductHandler = deleteProductHandler;
window.updateOrderStatusHandler = updateOrderStatusHandler;
window.deleteOrderHandler = deleteOrderHandler;
window.deleteUserHandler = deleteUserHandler;

document.addEventListener('DOMContentLoaded', () => {
    const productImage = document.getElementById('productImage');
    if (productImage) {
        productImage.addEventListener('input', (e) => {
            const preview = document.getElementById('imagePreview');
            if (preview) preview.innerHTML = e.target.value ? `<img src="${e.target.value}" style="width:100%;height:100%;object-fit:cover;">` : '<span>🖼️</span>';
        });
    }
    const editProductImage = document.getElementById('editProductImage');
    if (editProductImage) {
        editProductImage.addEventListener('input', (e) => {
            const preview = document.getElementById('editImagePreview');
            if (preview) preview.innerHTML = e.target.value ? `<img src="${e.target.value}" style="width:100%;height:100%;object-fit:cover;">` : '<span>🖼️</span>';
        });
    }
    
    if (window.location.pathname.includes('admin.html')) {
        checkAdminAccess().then(ok => { if (ok) showAdminSection('dashboard'); });
    }
});