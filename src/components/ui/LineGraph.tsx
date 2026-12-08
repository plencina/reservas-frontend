import { useState, useEffect } from "react"
import { nanoid } from "nanoid"

interface Value {
    name: string
    quantity: number
}

const Line = ({ value, index }: { value: number, index: number }) => {
    return <div className="graph-column">
        <div className="graph-line" style={{ height: value + 'px' }}></div>
        <p className="font-small">{index + 1}</p>
    </div>
}

export default function LineGraph({ values, title }: { values: Value[], title: string }) {
    const [unit, setUnit] = useState<number>(0)
    const max = values.map(element => element.quantity).sort().reverse()[0]
    const height = 16 * 5

    useEffect(() => {
        setUnit(height / max)
    }, [])

    return <div className="card gap-05 line-graph">
        <h3 className="padding-b-1">{title}</h3>
        <div className="linegraph">
            {values.map((element, index) => <Line key={nanoid()} value={unit * element.quantity} index={index} />)}
        </div>
        <p className="ref">Referencias</p>
        <div>
            {values.map((element, index) => <div className="flex" key={nanoid()}>
                <p className="resume-number">{(index + 1).toString().padStart(2, '0')}</p>
                <p>{element.name} ( {element.quantity} )</p>
            </div>)}
        </div>
    </div>
}