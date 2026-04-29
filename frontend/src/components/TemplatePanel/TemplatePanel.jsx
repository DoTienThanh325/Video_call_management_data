export default function TemplatePanel({ modeConfig, onSelect, selectedDb, collections }) {
  const collection = collections?.[0] || 'collection';

  const handleTemplate = (tpl) => {
    const query = tpl.query.replace(/{col}/g, collection);
    onSelect(query);
  };

  return (
    <div className="template-panel">
      <div className="template-title">Template nhanh — {modeConfig?.label}</div>
      <div className="template-list">
        {modeConfig?.templates.map((tpl, i) => (
          <button
            key={i}
            className="template-chip"
            style={{ '--mode-color': modeConfig.color }}
            onClick={() => handleTemplate(tpl)}
            title={tpl.query.replace(/{col}/g, collection)}
          >
            {tpl.label}
          </button>
        ))}
      </div>
    </div>
  );
}
