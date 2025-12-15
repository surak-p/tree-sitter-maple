/**
 * Tree-sitter grammar for Maple programming language
 * Based on Maple Language Reference
 */

module.exports = grammar({
  name: "maple",

  extras: $ => [
    $.comment,
    $.block_comment,
    /\s/
  ],

  word: $ => $.identifier,

  conflicts: $ => [
    [$._simple_expression, $.arrow_expression],
    [$.parameter, $._simple_expression],
    [$.catch_binding, $._simple_expression],
  ],

  rules: {
    // Top-level
    source_file: $ => repeat($._statement),

    _statement: $ => choice(
      $.assignment_statement,
      $.if_statement,
      $.for_statement,
      $.while_statement,
      $.try_statement,
      $.use_statement,
      $.return_statement,
      $.error_statement,
      $.break_statement,
      $.next_statement,
      $.read_statement,
      $.save_statement,
      $.expression_statement,
    ),

    // Statements end with ; or :
    statement_terminator: $ => choice(';', ':'),

    expression_statement: $ => seq(
      $._expression,
      $.statement_terminator
    ),

    // Assignment - handles all assignment including proc and module
    assignment_statement: $ => seq(
      field('left', $._lvalue),
      ':=',
      field('right', $._expression),
      $.statement_terminator
    ),

    _lvalue: $ => choice(
      $.identifier,
      $.indexed_expression,
      $.member_expression
    ),

    // Procedure expression (not definition - that's handled by assignment)
    procedure_expression: $ => seq(
      'proc',
      '(',
      optional($.parameter_list),
      ')',
      optional($.return_type),
      repeat($._declaration),
      optional($._statement_sequence),
      'end',
      'proc'
    ),

    return_type: $ => seq('::', $.type_expression),

    _declaration: $ => choice(
      $.local_declaration,
      $.global_declaration,
      $.option_declaration,
      $.description_declaration,
      $.uses_declaration,
      $.export_declaration
    ),

    _statement_sequence: $ => repeat1($._statement),

    parameter_list: $ => seq(
      $.parameter,
      repeat(seq(',', $.parameter))
    ),

    parameter: $ => seq(
      field('name', $.identifier),
      optional(seq('::', field('type', $.type_expression)))
    ),

    local_declaration: $ => seq(
      'local',
      $.identifier_list,
      ';'
    ),

    global_declaration: $ => seq(
      'global',
      $.identifier_list,
      ';'
    ),

    option_declaration: $ => seq(
      choice('option', 'options'),
      $.option_list,
      ';'
    ),

    option_list: $ => seq(
      $.option_item,
      repeat(seq(',', $.option_item))
    ),

    option_item: $ => choice(
      $.identifier,
      seq($.identifier, '=', $._simple_expression)
    ),

    description_declaration: $ => seq(
      'description',
      $.string,
      ';'
    ),

    uses_declaration: $ => seq(
      'uses',
      $.identifier_list,
      ';'
    ),

    export_declaration: $ => seq(
      'export',
      $.identifier_list,
      ';'
    ),

    identifier_list: $ => seq(
      $.identifier,
      repeat(seq(',', $.identifier))
    ),

    // Module expression
    module_expression: $ => seq(
      'module',
      '(',
      optional($.identifier),
      ')',
      repeat($._declaration),
      optional($._statement_sequence),
      'end',
      'module'
    ),

    // Control flow - if
    if_statement: $ => seq(
      'if',
      field('condition', $._expression),
      'then',
      optional($._statement_sequence),
      repeat($.elif_clause),
      optional($.else_clause),
      $._if_end,
      optional($.statement_terminator)
    ),

    _if_end: $ => choice('fi', seq('end', 'if')),

    elif_clause: $ => seq(
      'elif',
      field('condition', $._expression),
      'then',
      optional($._statement_sequence)
    ),

    else_clause: $ => seq(
      'else',
      optional($._statement_sequence)
    ),

    // Control flow - for
    for_statement: $ => seq(
      'for',
      field('variable', $.identifier),
      optional($.from_clause),
      optional($.to_clause),
      optional($.by_clause),
      optional($.while_clause),
      'do',
      optional($._statement_sequence),
      $._do_end,
      optional($.statement_terminator)
    ),

    from_clause: $ => seq('from', $._expression),
    to_clause: $ => seq('to', $._expression),
    by_clause: $ => seq('by', $._expression),
    while_clause: $ => seq('while', $._expression),

    _do_end: $ => choice('od', seq('end', 'do')),

    // Control flow - while
    while_statement: $ => seq(
      'while',
      field('condition', $._expression),
      'do',
      optional($._statement_sequence),
      $._do_end,
      optional($.statement_terminator)
    ),

    // Try-catch
    try_statement: $ => seq(
      'try',
      optional($._statement_sequence),
      optional($.catch_clause),
      optional($.finally_clause),
      'end',
      'try',
      optional($.statement_terminator)
    ),

    catch_clause: $ => prec.right(seq(
      'catch',
      optional($.catch_binding),
      optional($._statement_sequence)
    )),

    catch_binding: $ => seq($.identifier, ':'),

    finally_clause: $ => seq(
      'finally',
      optional($._statement_sequence)
    ),

    // Use statement
    use_statement: $ => seq(
      'use',
      $.use_bindings,
      'in',
      optional($._statement_sequence),
      'end',
      'use',
      optional($.statement_terminator)
    ),

    use_bindings: $ => seq(
      $.use_binding,
      repeat(seq(',', $.use_binding))
    ),

    use_binding: $ => choice(
      $.identifier,
      seq($.identifier, '=', $._simple_expression)
    ),

    // Simple statements
    return_statement: $ => seq(
      'return',
      optional($._expression),
      $.statement_terminator
    ),

    error_statement: $ => seq(
      'error',
      optional($._expression),
      $.statement_terminator
    ),

    break_statement: $ => seq(
      'break',
      $.statement_terminator
    ),

    next_statement: $ => seq(
      'next',
      $.statement_terminator
    ),

    read_statement: $ => seq(
      'read',
      $.string,
      $.statement_terminator
    ),

    save_statement: $ => seq(
      'save',
      $._expression,
      $.statement_terminator
    ),

    // Expressions
    _expression: $ => choice(
      $._simple_expression,
      $.binary_expression,
      $.unary_expression,
      $.conditional_expression,
      $.arrow_expression,
    ),

    _simple_expression: $ => choice(
      $.identifier,
      $.number,
      $.string,
      $.name,
      $.unevaluated_expression,
      $.boolean,
      $.null_literal,
      $.list,
      $.set,
      $.table,
      $.procedure_expression,
      $.module_expression,
      $.parenthesized_expression,
      $.indexed_expression,
      $.function_call,
      $.member_expression,
    ),

    parenthesized_expression: $ => seq(
      '(',
      $._expression,
      ')'
    ),

    // Unary expressions
    unary_expression: $ => choice(
      prec(14, seq('not', $._expression)),
      prec(14, seq('-', $._simple_expression)),
      prec(14, seq('+', $._simple_expression)),
      prec.left(15, seq($._simple_expression, '!'))  // factorial
    ),

    // Binary expressions with precedence
    binary_expression: $ => choice(
      // Logical (lowest precedence)
      prec.left(1, seq($._expression, 'implies', $._expression)),
      prec.left(2, seq($._expression, 'or', $._expression)),
      prec.left(2, seq($._expression, 'xor', $._expression)),
      prec.left(3, seq($._expression, 'and', $._expression)),

      // Comparison
      prec.left(4, seq($._expression, '<', $._expression)),
      prec.left(4, seq($._expression, '<=', $._expression)),
      prec.left(4, seq($._expression, '>', $._expression)),
      prec.left(4, seq($._expression, '>=', $._expression)),
      prec.left(4, seq($._expression, '=', $._expression)),
      prec.left(4, seq($._expression, '<>', $._expression)),
      prec.left(4, seq($._expression, 'in', $._expression)),

      // Set operations
      prec.left(5, seq($._expression, 'union', $._expression)),
      prec.left(5, seq($._expression, 'minus', $._expression)),
      prec.left(5, seq($._expression, 'intersect', $._expression)),
      prec.left(5, seq($._expression, 'subset', $._expression)),

      // Range
      prec.left(5, seq($._expression, '..', $._expression)),

      // Sequence/Dollar
      prec.left(5, seq($._expression, '$', $._expression)),

      // Additive
      prec.left(6, seq($._expression, '+', $._expression)),
      prec.left(6, seq($._expression, '-', $._expression)),

      // Multiplicative
      prec.left(7, seq($._expression, '*', $._expression)),
      prec.left(7, seq($._expression, '/', $._expression)),
      prec.left(7, seq($._expression, 'mod', $._expression)),

      // Composition and application
      prec.left(8, seq($._expression, '@', $._expression)),
      prec.left(8, seq($._expression, '@@', $._expression)),
      prec.left(8, seq($._expression, '.', $._expression)),

      // Exponentiation (right associative)
      prec.right(9, seq($._expression, '^', $._expression)),

      // String concatenation
      prec.left(10, seq($._expression, '||', $._expression)),

      // Type assertion
      prec.left(11, seq($._expression, '::', $.type_expression)),

      // Assuming
      prec.left(-1, seq($._expression, 'assuming', $._expression)),
    ),

    // Arrow expression (lambda)
    arrow_expression: $ => prec.right(-2, seq(
      choice(
        $.identifier,
        seq('(', optional($.parameter_list), ')')
      ),
      '->',
      $._expression
    )),

    // Conditional expression
    conditional_expression: $ => seq(
      '`if`',
      '(',
      field('condition', $._expression),
      ',',
      field('then', $._expression),
      ',',
      field('else', $._expression),
      ')'
    ),

    // Indexed expression
    indexed_expression: $ => prec.left(16, seq(
      $._simple_expression,
      '[',
      $._expression,
      ']'
    )),

    // Function call
    function_call: $ => prec.left(16, seq(
      field('function', $._simple_expression),
      '(',
      optional($._expression),
      ')'
    )),

    // Member expression (module member access)
    member_expression: $ => prec.left(16, seq(
      $._simple_expression,
      ':-',
      $.identifier
    )),

    // Type expression
    type_expression: $ => prec.left(choice(
      $.identifier,
      seq($.identifier, '(', optional($._expression), ')')
    )),

    // Literals
    list: $ => seq(
      '[',
      optional($._expression),
      ']'
    ),

    set: $ => seq(
      '{',
      optional($._expression),
      '}'
    ),

    table: $ => seq(
      'table',
      '(',
      optional($._expression),
      ')'
    ),

    // Identifiers and literals
    identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,

    number: $ => choice(
      $.integer,
      $.float
    ),

    integer: $ => /[0-9]+/,

    float: $ => /[0-9]+\.[0-9]*([eE][+-]?[0-9]+)?|[0-9]*\.[0-9]+([eE][+-]?[0-9]+)?|[0-9]+[eE][+-]?[0-9]+/,

    string: $ => seq(
      '"',
      repeat(choice(
        /[^"\\]+/,
        $.escape_sequence
      )),
      '"'
    ),

    // Backtick-quoted name
    name: $ => seq(
      '`',
      repeat(choice(
        /[^`\\]+/,
        $.escape_sequence
      )),
      '`'
    ),

    // Single-quoted unevaluated expression
    unevaluated_expression: $ => seq(
      "'",
      /[^']*/,
      "'"
    ),

    escape_sequence: $ => /\\./,

    boolean: $ => choice('true', 'false'),

    null_literal: $ => choice('NULL', 'FAIL', 'undefined'),

    // Comments
    comment: $ => seq('#', /.*/),

    block_comment: $ => seq(
      '(*',
      /[^*]*\*+([^)*][^*]*\*+)*/,
      ')'
    ),
  }
});
