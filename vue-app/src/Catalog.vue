<script
    setup>    import { ref, onMounted } from 'vue'; import { useCompare } from './store'; const store = useCompare(), products = ref([]), categories = ref([]), q = ref(''), category = ref(''), maxPrice = ref(''), sort = ref('rating'), page = ref(1), pages = ref(1), error = ref(''), loading = ref(false); async function load() { loading.value = true; error.value = ''; try { const params = new URLSearchParams({ q: q.value, sort: sort.value, page: page.value }); if (category.value) params.set('category', category.value); if (maxPrice.value !== '') params.set('maxPrice', maxPrice.value); const r = await fetch('/api/products?' + params); if (!r.ok) throw Error('Unable to load products'); const j = await r.json(); products.value = j.data; pages.value = j.pagination.totalPages; } catch (e) { error.value = e.message; } finally { loading.value = false; } } onMounted(async () => { try { categories.value = (await (await fetch('/api/categories/type/product')).json()).data || []; } catch { } load(); });</script>
<template>
    <h1>Discover your next product</h1>
    <form @submit.prevent="page = 1; load()"><input v-model="q" placeholder="Search products"><select v-model="category">
            <option value="">All categories</option>
            <option v-for="c in categories" :value="c.slug" :key="c._id">{{ c.name }}</option>
        </select><input v-model="maxPrice" type="number" min="0" placeholder="Maximum USD price"><select v-model="sort">
            <option value="rating">Rating</option>
            <option value="price-low">Lowest price</option>
            <option value="price-high">Highest price</option>
        </select><button>Search</button></form>
    <p v-if="loading">Loading…</p>
    <p v-if="error">{{ error }}</p>
    <div class="grid">
        <article v-for="p in products" :key="p._id">
            <h2>{{ p.name }}</h2>
            <p>{{ p.brand }} · {{ p.category }}</p><strong>{{ p.currency }} {{ p.price }}</strong>
            <p>★ {{ p.rating }}</p><button @click="store.toggle(p)"
                :disabled="!store.items.some(x => x._id === p._id) && (store.items.length >= 4 || store.items.some(x => x.category !== p.category || x.currency !== p.currency))">{{store.items.some(x => x._id === p._id) ? 'Remove' : 'Compare'}}</button>
        </article>
    </div>
    <p v-if="!loading && !products.length">No products found.</p><button :disabled="page <= 1"
        @click="page--; load()">Previous</button> {{ page }} / {{ Math.max(1, pages) }} <button :disabled="page >= pages"
        @click="page++; load()">Next</button>
</template>
