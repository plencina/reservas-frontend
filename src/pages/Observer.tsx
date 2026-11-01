import styles from "./styles.module.css"
import { useEffect } from "react"

export default function Observer() {
    useEffect(() => {
        const footer = document.getElementById('footer')
        const callback = ([element]: IntersectionObserverEntry[]) => {
            if (element.isIntersecting) {
                console.log(element.target.id)
            }
        }

        const config: IntersectionObserverInit = {
            root: null,
            threshold: 1.0
        }

        const observer = new IntersectionObserver(callback, config)
        observer.observe(footer!)
        return () => {
            observer.disconnect()
        }
    }, [])

    return <div className={styles.container} >
    </div>
}