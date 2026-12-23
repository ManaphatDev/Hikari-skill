# Web code patterns (React / Next.js / Vue / Tailwind v4 / HTML)

Assumes the token mapping in `../../core/references/tokens.md` (classes like `bg-surface`, `text-fg-2`, `border-line-strong`).

## Focus ring that is always visible
```css
:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}
/* Sticky header must not hide focused or anchored content */
html { scroll-padding-top: 72px; }
```

## View state in the URL (Next.js App Router)
```tsx
"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export function StatusFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const status = params.get("status") ?? "all";

  function setStatus(next: string) {
    const q = new URLSearchParams(params);
    next === "all" ? q.delete("status") : q.set("status", next);
    q.delete("page"); // filter change resets pagination
    router.replace(`${pathname}?${q.toString()}`, { scroll: false });
  }

  return (
    <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
      {["all", "open", "in_progress", "done"].map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={status === s}
          onClick={() => setStatus(s)}
          className="min-h-9 rounded-full border border-line-strong px-3 text-sm aria-pressed:bg-accent-soft aria-pressed:text-accent-soft-text aria-pressed:border-transparent"
        >
          {labels[s]}
        </button>
      ))}
    </div>
  );
}
```

## View state in the URL (Vue 3 + Vue Router)
```vue
<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();
const statuses = ["all", "open", "in_progress", "done"] as const;

const status = computed({
  get: () => (route.query.status as string) ?? "all",
  set: (v: string) =>
    router.replace({ query: { ...route.query, status: v === "all" ? undefined : v, page: undefined } }),
});
</script>

<template>
  <div role="group" aria-label="Filter by status" class="flex flex-wrap gap-2">
    <button
      v-for="s in statuses" :key="s" type="button"
      :aria-pressed="status === s" @click="status = s"
      class="min-h-9 rounded-full border border-line-strong px-3 text-sm aria-pressed:bg-accent-soft aria-pressed:text-accent-soft-text"
    >{{ labels[s] }}</button>
  </div>
</template>
```
Svelte/SvelteKit: same rule with `$page.url.searchParams` and `goto(url, { replaceState: true, noScroll: true })`.

## Data table with real alignment and narrow-width fallback
```tsx
// Locale-aware money; locale and currency come from the app's settings
const formatMoney = (value: number, locale: string, currency: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);

<div className="overflow-x-auto rounded-l border border-line bg-surface">
  <table className="w-full min-w-[720px] text-sm">
    <thead className="sticky top-0 bg-surface text-fg-2">
      <tr className="border-b border-line">
        <th scope="col" className="px-4 py-3 text-left font-medium">Order</th>
        <th scope="col" className="px-4 py-3 text-left font-medium">Customer</th>
        <th scope="col" className="px-4 py-3 text-right font-medium" aria-sort="descending">Amount</th>
        <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody className="tabular-nums">
      {rows.map((r) => (
        <tr key={r.id} className="border-b border-line last:border-0 hover:bg-surface-2">
          <td className="px-4 py-3"><a href={`/orders/${r.id}`} className="font-medium text-fg hover:underline">{r.code}</a></td>
          <td className="px-4 py-3">{r.customer}</td>
          <td className="px-4 py-3 text-right">{formatMoney(r.amount, locale, currency)}</td>
          <td className="px-2 py-1 text-right"><RowMenu row={r} /></td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

## Accessible field with inline error
```tsx
<div className="flex flex-col gap-1.5">
  <label htmlFor="phone" className="font-medium">Mobile number</label>
  <input
    id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel"
    placeholder="0812345678…"
    aria-invalid={!!error} aria-describedby={error ? "phone-error" : undefined}
    className="h-11 rounded-m border border-line-strong bg-surface px-3 text-base aria-invalid:border-danger"
  />
  {error && <p id="phone-error" className="text-sm text-danger">{error}</p>}
</div>
```

## Submit button: enabled until it starts, then busy
```tsx
<button
  type="submit"
  aria-disabled={pending}              // not `disabled`: it would drop keyboard focus
  onClick={(e) => pending && e.preventDefault()}
  aria-busy={pending}
  className="inline-flex h-11 items-center justify-center gap-2 rounded-m bg-accent px-5 font-medium text-on-accent transition active:scale-[0.97] aria-disabled:opacity-70 motion-reduce:active:scale-100"
>
  {pending && <Spinner aria-hidden="true" />}
  {pending ? "Saving…" : "Save changes"}
</button>
```

## Native dialog for confirmations
```tsx
const ref = useRef<HTMLDialogElement>(null);
// open: ref.current?.showModal();  Esc closes and focus returns automatically
<dialog ref={ref} aria-labelledby="del-title" className="rounded-l p-6 backdrop:bg-black/40">
  <h2 id="del-title" className="text-lg font-semibold">Delete 3 items?</h2>
  <p className="mt-2 text-fg-2">They are removed for everyone. This cannot be undone.</p>
  <form method="dialog" className="mt-6 flex justify-end gap-2">
    <button value="cancel" className="h-10 rounded-m px-4">Keep items</button>
    <button value="confirm" className="h-10 rounded-m bg-danger-solid px-4 text-on-danger">Delete 3 items</button>
  </form>
</dialog>
```

## Skeleton that respects reduced motion
```tsx
<div aria-hidden="true" className="h-4 w-2/3 rounded-s bg-surface-2 motion-safe:animate-pulse" />
<p role="status" className="sr-only">Loading items…</p>
```

## Bad → good

| Bad | Good |
|---|---|
| `<div onClick={() => router.push(...)}>` | `<a href>` / `<Link>` |
| `outline: none` | `:focus-visible` ring with 3:1 contrast |
| Submit disabled until form valid | Enabled; on submit focus first error |
| Filters in component state only | Filters in URL query |
| `transition: all .3s` | `transition: opacity .2s, transform .2s` |
| Table cramped at 375px | Table in scroll container or card rows below 600px |
