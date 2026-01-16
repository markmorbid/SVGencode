import * as React from 'react'

class DumbTextarea extends React.Component {

    handleChange(event) {
        
    }

    handleApply() {
        if (this.props.onApply && this.props.content) {
            this.props.onApply(this.props.content);
        }
    }

    handleCopy() {
        if (this.props.content) {
            navigator.clipboard.writeText(this.props.content);
        }
    }

    render() {
        const content = this.props.content;
        
        return (
            <div className={this.props.className + " modification-block"}>
                <div className="modification-header">
                    <label htmlFor={this.props.id} className="modification-label">{this.props.label}</label>
                    <div className="modification-actions">
                        {this.props.onApply && (
                            <button
                                onClick={this.handleApply.bind(this)}
                                className="action-button action-button-apply"
                                title="Apply to main textarea"
                            >
                                <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 6L9 17l-5-5"/>
                                </svg>
                                Apply
                            </button>
                        )}
                        <button
                            onClick={this.handleCopy.bind(this)}
                            className="action-button action-button-copy"
                            title="Copy to clipboard"
                            disabled={!content}
                        >
                            <svg className="action-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"/>
                            </svg>
                            Copy
                        </button>
                    </div>
                </div>
                <p className="modification-description">{this.props.children}</p>
                <textarea value={content} onChange={this.handleChange} id={this.props.id} rows={this.props.rows} className="modification-textarea" placeholder="Generated"/>
            </div>
        );
    }
}

export default DumbTextarea