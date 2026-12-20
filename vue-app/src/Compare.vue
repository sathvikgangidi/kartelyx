<script
    setup>    import { useCompare } from './store'; import { computed } from 'vue'; const store = useCompare(); const cheapest = computed(() => [...store.items].sort((a, b) => a.price - b.price)[0]);</script>
<template>
    <h1>Compare products</h1>
    <p v-if="store.items.length < 2">Select at least two products in the same category and currency.</p>
    <div style="overflow:auto">
        <table v-if="store.items.length">
            <thead>
                <tr>
                    <th>Feature</th>
                    <th v-for="p in store.items" :key="p._id">{{ p.name }}</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <th>Price</th>
                    <td v-for="p in store.items" :key="p._id">{{ p.currency }} {{ p.price }}</td>
                </tr>
                <tr>
                    <th>Rating</th>
                    <td v-for="p in store.items" :key="p._id">{{ p.rating }}</td>
                </tr>
                <tr>
                    <th>Brand</th>
                    <td v-for="p in store.items" :key="p._id">{{ p.brand }}</td>
                </tr>
                <tr>
                    <th>Remove</th>
                    <td v-for="p in store.items" :key="p._id"><button @click="store.toggle(p)">Remove</button></td>
                </tr>
            </tbody>
        </table>
    </div>
    <p v-if="store.items.length >= 2">Lowest price: {{ cheapest.name }}</p>
</template>
