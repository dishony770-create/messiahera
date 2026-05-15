## Plan: Replace Yechi Proclamation with Community CTA

### What to change
On the homepage (`src/pages/Index.tsx`), remove the Yechi proclamation divider section (lines 165-179) and replace it with a styled call-to-action button that links to `/community/join`.

### Current section
```
<section ref={yechiReveal.ref} className={`bg-primary py-12 text-primary-foreground md:py-16 ${revealCls(yechiReveal.revealed)}`}>
  <div className="container">
    <div className="mx-auto flex max-w-4xl items-center gap-4 md:gap-6">
      ... "Long live our Master, our Teacher and our Rebbe, the King Messiah, forever" ...
    </div>
  </div>
</section>
```

### New section
A centered button wrapped in a `<Link>` to `/community/join`, using the existing `btn-royal` class to match the site's royal/gold styling.

### Cleanup
- Remove the `yechiReveal` ref and `useReveal` usage associated with this section.
- Remove unused `yechiReveal` hook call if no other section uses it.

No other files need changes.