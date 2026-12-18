"""
Backtracking: N-Queens solver.

Course project: DSA Research Projects, Backtracking

Idea: place queens row by row. If a row has no safe column,
undo the previous queen (backtrack) and try its next column.

Board representation: board[r] = column of the queen in row r.
Because each row holds exactly one queen, two queens can never
share a row, so only columns and diagonals need to be checked.

Usage:
    python backtracking.py
"""


def is_safe(board, row, col):
    """Return True if a queen at (row, col) does not attack earlier queens."""
    for r in range(row):
        # Same column conflict
        if board[r] == col:
            return False

        # Same diagonal conflict (equal row distance and column distance)
        if abs(r - row) == abs(board[r] - col):
            return False

    return True


def solve(board, row, n, solutions):
    """Place queens from `row` downwards; save every complete solution."""
    # Base case: all n rows have a queen, so this is a full solution
    if row == n:
        # Copy the board so later backtracking does not change the saved solution
        solutions.append(board[:])
        return

    # Try every column in the current row
    for col in range(n):
        if is_safe(board, row, col):
            board.append(col)                    # place the queen
            solve(board, row + 1, n, solutions)  # go deeper (next row)
            board.pop()                          # undo the choice (backtrack)


def solve_n_queens(n):
    """Return a list of all solutions for an n x n board."""
    board = []
    solutions = []
    solve(board, 0, n, solutions)
    return solutions


def print_board(board):
    """Print one solution: 'Q' for a queen, '.' for an empty square."""
    n = len(board)
    for col in board:
        row_str = ""
        for c in range(n):
            if c == col:
                row_str += "Q "
            else:
                row_str += ". "
        print(row_str)


def main():
    # Sample run for N = 4
    solutions = solve_n_queens(4)
    print("Total solutions for N=4:", len(solutions))
    for sol in solutions:
        print_board(sol)
        print()

    # Check the number of solutions for N = 1..8
    for n in range(1, 9):
        count = len(solve_n_queens(n))
        print("N =", n, ":", count, "solutions")


if __name__ == "__main__":
    main()


# Sample output (python backtracking.py):
#
# Total solutions for N=4: 2
# . Q . .
# . . . Q
# Q . . .
# . . Q .
#
# . . Q .
# Q . . .
# . . . Q
# . Q . .
#
# N = 1 : 1 solutions
# N = 2 : 0 solutions
# N = 3 : 0 solutions
# N = 4 : 2 solutions
# N = 5 : 10 solutions
# N = 6 : 4 solutions
# N = 7 : 40 solutions
# N = 8 : 92 solutions