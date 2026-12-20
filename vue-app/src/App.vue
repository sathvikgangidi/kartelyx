<script setup>import { useCompare } from './store'; const store = useCompare();</script>
<template>
    <header><a class="logo" href="/">Kartelyx</a>
        <nav>
            <RouterLink to="/">Products</RouterLink>
            <RouterLink to="/compare">Compare ({{ store.items.length }})</RouterLink><a href="/blog">Blog</a>
        </nav>
    </header>
    <main>
        <RouterView />
    </main>
</template>
