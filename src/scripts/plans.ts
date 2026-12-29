/**
 * Plans: each "Book ..." link goes to the form and selects that plan.
 * Also works from any other link with a data-plan value.
 */
export function initPlans() {
  const select = document.getElementById('plan') as HTMLSelectElement | null;
  if (!select) return;
  document.querySelectorAll<HTMLAnchorElement>('a[data-plan]').forEach((a) =>
    a.addEventListener('click', () => {
      const value = a.dataset.plan!;
      if (![...select.options].some((o) => o.value === value)) return;
      select.value = value;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }),
  );
}
