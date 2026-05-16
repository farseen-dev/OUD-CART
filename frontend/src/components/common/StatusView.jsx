export function StatusView({ title, copy, action }) {
  return (
    <div className="glass-panel rounded-[30px] p-8 text-center">
      <h2 className="font-display text-4xl">{title}</h2>
      {copy ? <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/65">{copy}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
