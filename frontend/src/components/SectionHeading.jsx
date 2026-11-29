export default function SectionHeading({ title, description }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-noir">{title}</h2>
      <div className="mt-3 flex w-80 max-w-full items-center gap-1.5" aria-hidden="true">
        <span className="size-1.5 rounded-full bg-moss" />
        <span className="size-1.5 rounded-full bg-moss" />
        <span className="mr-1 size-1.5 rounded-full bg-moss" />
        <span className="h-0.75 flex-1 rounded-full bg-moss" />
      </div>
      {description && <p className="mt-4 text-base leading-relaxed text-noir/70">{description}</p>}
    </div>
  )
}
