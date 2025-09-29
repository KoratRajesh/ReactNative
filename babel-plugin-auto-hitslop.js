/**
 * Babel plugin that automatically adds hitSlop to Pressable components
 * that don't already have hitSlop defined.
 * 
 * This provides a global solution for increasing touch targets without
 * requiring changes to existing code.
 * 
 * Applied hitSlop: {top: 16, left: 16, right: 16, bottom: 16}
 */

const { types: t } = require('@babel/core');

module.exports = function(api) {
  api.cache(true);
  
  return {
    name: 'auto-hitslop',
    visitor: {
      JSXOpeningElement(path) {
        // Check if this is a Pressable element
        if (
          t.isJSXIdentifier(path.node.name) && 
          path.node.name.name === 'Pressable'
        ) {
          // Check if hitSlop prop already exists
          const hasHitSlop = path.node.attributes.some(attr => 
            t.isJSXAttribute(attr) && 
            t.isJSXIdentifier(attr.name) && 
            attr.name.name === 'hitSlop'
          );
          
          // If no hitSlop, add it
          if (!hasHitSlop) {
            const hitSlopValue = t.objectExpression([
              t.objectProperty(t.identifier('top'), t.numericLiteral(16)),
              t.objectProperty(t.identifier('left'), t.numericLiteral(16)),
              t.objectProperty(t.identifier('right'), t.numericLiteral(16)),
              t.objectProperty(t.identifier('bottom'), t.numericLiteral(16))
            ]);
            
            const hitSlopAttr = t.jSXAttribute(
              t.jSXIdentifier('hitSlop'),
              t.jSXExpressionContainer(hitSlopValue)
            );
            
            path.node.attributes.push(hitSlopAttr);
          }
        }
      }
    }
  };
};
