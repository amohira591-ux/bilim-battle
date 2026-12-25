export default function Link({ href, ...props }) { return <a href={`#${href}`} {...props} />; }
