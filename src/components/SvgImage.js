import * as React from 'react'

const SvgImage = ({ className, children }) => {

    function stripquotes(a) {
        if (a && typeof a === 'string' && a.charAt(0) === '"' && a.charAt(a.length-1) === '"') {
            return a.substr(1, a.length-2);
        }
        return a || '';
    }
    
    // Handle null/undefined/empty input
    if (!children || typeof children !== 'string') {
        return (
            <div className={className}></div>
        );
    }
    
    // Try to decode URI, but if it fails (not URI-encoded), use the original string
    var svg;
    try {
        svg = decodeURI(children);
    } catch (e) {
        // If decodeURI fails, the string is likely not URI-encoded, use as-is
        svg = children;
    }
    
    var svgout = stripquotes(svg);

    return (
        <div className={ className }
            dangerouslySetInnerHTML={{__html: svgout}}
        /> 
    )
}



export default SvgImage