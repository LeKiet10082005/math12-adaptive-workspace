export default function AppBreadcrumbs({ items, onNavigate }) {
  return (
    <nav className="app-breadcrumbs" aria-label="Vị trí hiện tại">
      <ol>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`}>
              {index > 0 && <span className="breadcrumb-separator" aria-hidden="true">/</span>}
              {item.path && !current ? (
                <button type="button" onClick={() => onNavigate(item.path)}>{item.label}</button>
              ) : (
                <span aria-current={current ? "page" : undefined}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
