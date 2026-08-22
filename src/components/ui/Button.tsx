import styles from './Button.module.css';

type ButtonProps = {
    children: React.ReactNode;
    onClick: () => void;
    type: number;
    disabled: boolean;
};

export default function Button({
    children,
    onClick,
    disabled = false,
    type = 1,

}: ButtonProps) {
    return (
        <button
            className={`
                ${styles.default}
                ${type == 1 && styles.type_one}
                ${type == 2 && styles.type_two}
                ${type == 3 && styles.type_three}
                `}
            onClick={onClick}
            disabled={disabled}
        > {children}
        </button>);
}  