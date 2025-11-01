class Button {
    constructor(private label: string, private onClickHandler: () => void) {}

    render(): HTMLButtonElement {
        const button = document.createElement('button');
        button.innerText = this.label;
        button.onclick = this.onClick.bind(this);
        return button;
    }

    private onClick(): void {
        this.onClickHandler();
    }
}

export default Button;