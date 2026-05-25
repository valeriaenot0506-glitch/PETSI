// js/firebase-db.js

async function getProducts() {
    const snapshot = await db.collection('products').get();
    const products = [];
    snapshot.forEach(doc => products.push({ id: doc.id, ...doc.data() }));
    return products;
}

async function getProductById(productId) {
    const doc = await db.collection('products').doc(productId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
}

async function addProductToDB(product) {
    const docRef = await db.collection('products').add(product);
    return { id: docRef.id, ...product };
}

async function updateProduct(productId, data) {
    await db.collection('products').doc(productId).update(data);
}

async function deleteProductFromDB(productId) {
    await db.collection('products').doc(productId).delete();
}

async function getReviews(productId) {
    const snapshot = await db.collection('reviews').where('productId', '==', productId).orderBy('createdAt', 'desc').get();
    const reviews = [];
    snapshot.forEach(doc => reviews.push({ id: doc.id, ...doc.data() }));
    return reviews;
}

async function addReviewToDB(review) {
    const docRef = await db.collection('reviews').add({ ...review, createdAt: new Date().toISOString() });
    return { id: docRef.id, ...review };
}

async function deleteReviewFromDB(reviewId) {
    await db.collection('reviews').doc(reviewId).delete();
}

async function getCart(userId) {
    const doc = await db.collection('carts').doc(userId).get();
    return doc.exists ? doc.data().items || [] : [];
}

async function saveCartToDB(userId, items) {
    await db.collection('carts').doc(userId).set({ userId, items, updatedAt: new Date().toISOString() });
}

async function getOrders(userId) {
    const snapshot = await db.collection('orders').where('userId', '==', userId).orderBy('createdAt', 'desc').get();
    const orders = [];
    snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));
    return orders;
}

async function getAllOrdersFromDB() {
    const snapshot = await db.collection('orders').orderBy('createdAt', 'desc').get();
    const orders = [];
    snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));
    return orders;
}

async function createOrderInDB(orderData) {
    const docRef = await db.collection('orders').add({ ...orderData, createdAt: new Date().toISOString(), status: 'new' });
    return { id: docRef.id, ...orderData };
}

async function updateOrderStatusInDB(orderId, status) {
    await db.collection('orders').doc(orderId).update({ status });
}

async function deleteOrderFromDB(orderId) {
    await db.collection('orders').doc(orderId).delete();
}

async function getUsersFromDB() {
    const snapshot = await db.collection('users').get();
    const users = [];
    snapshot.forEach(doc => users.push({ id: doc.id, ...doc.data() }));
    return users;
}

async function updateUserInDB(userId, data) {
    await db.collection('users').doc(userId).update(data);
}

async function deleteUserFromDB(userId) {
    await db.collection('users').doc(userId).delete();
}

async function getStatsFromDB() {
    const products = await getProducts();
    const orders = await getAllOrdersFromDB();
    const users = await getUsersFromDB();
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    return {
        productsCount: products.length,
        ordersCount: orders.length,
        usersCount: users.length,
        totalRevenue: totalRevenue
    };
}

window.getProducts = getProducts;
window.getProductById = getProductById;
window.addProductToDB = addProductToDB;
window.updateProduct = updateProduct;
window.deleteProductFromDB = deleteProductFromDB;
window.getReviews = getReviews;
window.addReviewToDB = addReviewToDB;
window.deleteReviewFromDB = deleteReviewFromDB;
window.getCart = getCart;
window.saveCartToDB = saveCartToDB;
window.getOrders = getOrders;
window.getAllOrdersFromDB = getAllOrdersFromDB;
window.createOrderInDB = createOrderInDB;
window.updateOrderStatusInDB = updateOrderStatusInDB;
window.deleteOrderFromDB = deleteOrderFromDB;
window.getUsersFromDB = getUsersFromDB;
window.updateUserInDB = updateUserInDB;
window.deleteUserFromDB = deleteUserFromDB;
window.getStatsFromDB = getStatsFromDB;