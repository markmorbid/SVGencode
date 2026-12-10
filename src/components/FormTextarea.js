import * as React from 'react'

class FormTextarea extends React.Component {
    
    constructor(props) {
        super(props);
        this.handleChange = this.handleChange.bind(this);
    }

    handleChange(event) {
        this.props.onSvgChange(event.target.value);
    }

    handleCopy() {
        if (this.props.svgRawCode) {
            navigator.clipboard.writeText(this.props.svgRawCode);
        }
    }

    handleDownload() {
        if (!this.props.svgRawCode) return;
        
        const blob = new Blob([this.props.svgRawCode], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'svg-image.svg';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    render() {
        const svgRawCode = this.props.svgRawCode;

        return (
            <div className={this.props.className + " main-input-wrapper"}>
                <div className="main-input-header">
                    {/* Undo/Redo buttons */}
                    {this.props.onUndo && this.props.onRedo && (
                        <div className="history-controls">
                            <button
                                onClick={this.props.onUndo}
                                disabled={!this.props.canUndo}
                                className="history-button history-button-undo"
                                title="Undo"
                            >
                                <svg className="history-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Undo
                            </button>
                            <button
                                onClick={this.props.onRedo}
                                disabled={!this.props.canRedo}
                                className="history-button history-button-redo"
                                title="Redo"
                            >
                                Redo
                                <svg className="history-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </button>
                        </div>
                    )}
                    <h2 htmlFor="SvgSourceTextarea" className="main-input-label">{this.props.label}</h2>
                    <div className="main-input-actions">
                        <button
                            onClick={this.handleCopy.bind(this)}
                            disabled={!svgRawCode}
                            className="action-button action-button-copy"
                            title="Copy code"
                        >
                             <svg className="action-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"/>
                            </svg>
                            Copy
                        </button>
                        <button
                            onClick={this.handleDownload.bind(this)}
                            disabled={!svgRawCode}
                            className="action-button action-button-download"
                            title="Download SVG"
                        >
                            <svg className="action-icon" viewBox="0 0 30 30"><path d="M25.462,19.105v6.848H4.515v-6.848H0.489v8.861c0,1.111,0.9,2.012,2.016,2.012h24.967c1.115,0,2.016-0.9,2.016-2.012 v-8.861H25.462z"/><path d="M14.62,18.426l-5.764-6.965c0,0-0.877-0.828,0.074-0.828s3.248,0,3.248,0s0-0.557,0-1.416c0-2.449,0-6.906,0-8.723 c0,0-0.129-0.494,0.615-0.494c0.75,0,4.035,0,4.572,0c0.536,0,0.524,0.416,0.524,0.416c0,1.762,0,6.373,0,8.742 c0,0.768,0,1.266,0,1.266s1.842,0,2.998,0c1.154,0,0.285,0.867,0.285,0.867s-4.904,6.51-5.588,7.193 C15.092,18.979,14.62,18.426,14.62,18.426z"/></svg>
                            Download
                        </button>
                        {this.props.onReset && (
                            <button
                                onClick={this.props.onReset}
                                disabled={!this.props.canReset}
                                className="action-button action-button-reset"
                                title="Reset to original"
                            >
                            <svg className="action-icon" viewBox="0.18 0 16 16" fill="currentColor"><path d="M 13.693973996608253 9.424711111111112 c -0.38747314867156585 1.4213333333333333 -1.3150932730356133 2.6094222222222223 -2.6119163369135108 3.3450666666666664 c -1.2966421707179199 0.7356444444444444 -2.80728094968909 0.9313777777777776 -4.253521763708309 0.5502222222222223 c -2.9856416054267947 -0.7863111111111111 -4.763821368004523 -3.812977777777778 -3.9639118145845114 -6.747200000000001 C 3.6645336348219333 3.638577777777778 6.744782362916903 1.8915555555555557 9.73024307518372 2.6773333333333333 c 0.7621028829847372 0.20071111111111112 1.4608931599773884 0.5543111111111111 2.0645336348219336 1.0327111111111111 l -1.5102769926512156 1.4844444444444445 h 4.821526286037309 V 0.45599999999999996 l -1.5111814584511023 1.4851555555555553 c -0.9225551158846805 -0.7831111111111112 -2.013883550028264 -1.3528888888888888 -3.2090446579988696 -1.6677333333333335 C 6.0510570944036175 -0.8679111111111111 1.5801017524024872 1.6691555555555553 0.41858677218767665 5.928888888888889 c -1.1613340870548332 4.259733333333333 1.420192198982476 8.653866666666666 5.754392312040701 9.795200000000001 C 6.874120972300735 15.908622222222224 7.585573770491803 16 8.292504239683437 16 c 1.4100621820237422 0 2.801673261729791 -0.3633777777777778 4.0556246466930475 -1.0748444444444445 c 1.8825551158846807 -1.0680888888888889 3.2291237987563592 -2.792711111111111 3.7918824194460146 -4.856355555555556 L 13.693973996608253 9.424711111111112 z"/></svg>
                                Reset
                            </button>
                        )}
                    </div>
                </div>
                <textarea 
                    value={svgRawCode} 
                    onChange={this.handleChange} 
                    id="SvgSourceTextarea" 
                    rows={this.props.rows}  
                    className="main-input-textarea"
                    placeholder="Paste your SVG code here..."
                />
                
                
            </div>
        );
    }
}

export default FormTextarea