export default function Changes() {
    const scrollBottom = () => {
        window.scrollTo({ top: document.body.scrollHeight - 15 * 16, behavior: 'smooth' })
    }
    return <button
        className="changes"
        onClick={scrollBottom}
    >
        Hay cambios sin guardar
    </button>
}