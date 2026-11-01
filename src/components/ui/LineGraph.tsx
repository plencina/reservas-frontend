import { useState, useRef, useEffect } from "react"
import { nanoid } from "nanoid"

interface Value {
    name: string
    quantity: number
}

const Line = ({ value, index }: { value: number, index: number }) => {
    return <div className="graph-column">
        <div style={{ height: value + 'px' }} className="graph-line"></div>
        <p>{index + 1}</p>
    </div>
}

export default function LineGraph({ values }: { values: Value[] }) {
    const [unit, setUnit] = useState<number>(0)
    const max = values.map(element => element.quantity).sort().reverse()[0]
    const height = 16 * 5
    useEffect(() => {
        setUnit(height / max)
    }, [])
    return <>
        <div className="linegraph">
            {values.map((element, index) => <Line key={nanoid()} value={unit * element.quantity} index={index} />)}
        </div>
        <div className="references">
            {values.map((element, index) => <span key={nanoid()}><p>{index + 1} = {element.name} ( {element.quantity} )</p></span>)}
        </div>
    </>
} 