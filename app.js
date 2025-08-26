document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector(".grid");
  const scoreDisplay = document.getElementById("score");
  const width = 8;
  const squares = [];
  let score = 0;

  const candyColors = [
    "url(images/red-candy.png)",
    "url(images/yellow-candy.png)",
    "url(images/orange-candy.png)",
    "url(images/purple-candy.png)",
    "url(images/green-candy.png)",
    "url(images/blue-candy.png)",
  ];

  // Create the board
  function createBoard() {
    for (let i = 0; i < width * width; i++) {
      const square = document.createElement("div");
      square.setAttribute("draggable", true);
      square.setAttribute("id", i);
      let randomColor = Math.floor(Math.random() * candyColors.length);
      square.style.backgroundImage = candyColors[randomColor];
      grid.appendChild(square);
      squares.push(square);
    }
  }
  createBoard();

  // --- Common Variables ---
  let colorBeingDragged;
  let colorBeingReplaced;
  let squareIdBeingDragged;
  let squareIdBeingReplaced;

  // --- PC Drag Events ---
  squares.forEach((square) => square.addEventListener("dragstart", dragStart));
  squares.forEach((square) => square.addEventListener("dragend", dragEnd));
  squares.forEach((square) => square.addEventListener("dragover", dragOver));
  squares.forEach((square) => square.addEventListener("dragenter", dragEnter));
  squares.forEach((square) => square.addEventListener("dragleave", dragLeave));
  squares.forEach((square) => square.addEventListener("drop", dragDrop));

  function dragStart() {
    colorBeingDragged = this.style.backgroundImage;
    squareIdBeingDragged = parseInt(this.id);
  }

  function dragOver(e) {
    e.preventDefault();
  }

  function dragEnter(e) {
    e.preventDefault();
  }

  function dragLeave() {}

  function dragDrop() {
    colorBeingReplaced = this.style.backgroundImage;
    squareIdBeingReplaced = parseInt(this.id);
    this.style.backgroundImage = colorBeingDragged;
    squares[squareIdBeingDragged].style.backgroundImage = colorBeingReplaced;
  }

  function dragEnd() {
    let validMoves = [
      squareIdBeingDragged - 1,
      squareIdBeingDragged - width,
      squareIdBeingDragged + 1,
      squareIdBeingDragged + width,
    ];
    let validMove = validMoves.includes(squareIdBeingReplaced);

    if (squareIdBeingReplaced && validMove) {
      squareIdBeingReplaced = null;
    } else if (squareIdBeingReplaced && !validMove) {
      squares[squareIdBeingReplaced].style.backgroundImage = colorBeingReplaced;
      squares[squareIdBeingDragged].style.backgroundImage = colorBeingDragged;
    } else {
      squares[squareIdBeingDragged].style.backgroundImage = colorBeingDragged;
    }
  }

  // --- Mobile Swipe Events ---
  let startX, startY;

  squares.forEach((square) => {
    square.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      squareIdBeingDragged = parseInt(square.id);
      colorBeingDragged = square.style.backgroundImage;
    });

    square.addEventListener("touchend", (e) => {
      let endX = e.changedTouches[0].clientX;
      let endY = e.changedTouches[0].clientY;

      let diffX = endX - startX;
      let diffY = endY - startY;

      if (Math.abs(diffX) > Math.abs(diffY)) {
        // horizontal swipe
        if (diffX > 30) {
          squareIdBeingReplaced = squareIdBeingDragged + 1; // right
        } else if (diffX < -30) {
          squareIdBeingReplaced = squareIdBeingDragged - 1; // left
        }
      } else {
        // vertical swipe
        if (diffY > 30) {
          squareIdBeingReplaced = squareIdBeingDragged + width; // down
        } else if (diffY < -30) {
          squareIdBeingReplaced = squareIdBeingDragged - width; // up
        }
      }

      // Perform swap if valid
      if (squareIdBeingReplaced >= 0 && squareIdBeingReplaced < width * width) {
        colorBeingReplaced =
          squares[squareIdBeingReplaced].style.backgroundImage;
        squares[squareIdBeingDragged].style.backgroundImage =
          colorBeingReplaced;
        squares[squareIdBeingReplaced].style.backgroundImage =
          colorBeingDragged;
      }

      dragEnd(); // reuse dragEnd logic to validate move
    });
  });

  // --- Gravity: Drop candies ---
  function moveIntoSquareBelow() {
    for (let i = 0; i < width * (width - 1); i++) {
      if (squares[i + width].style.backgroundImage === "") {
        squares[i + width].style.backgroundImage =
          squares[i].style.backgroundImage;
        squares[i].style.backgroundImage = "";
        const firstRow = Array.from({ length: width }, (_, idx) => idx);
        if (firstRow.includes(i) && squares[i].style.backgroundImage === "") {
          let randomColor = Math.floor(Math.random() * candyColors.length);
          squares[i].style.backgroundImage = candyColors[randomColor];
        }
      }
    }
  }

  // --- Match Checking ---
  function checkRowForFour() {
    for (let i = 0; i < width * width; i++) {
      let rowOfFour = [i, i + 1, i + 2, i + 3];
      let decidedColor = squares[i].style.backgroundImage;
      const isBlank = decidedColor === "";

      if (i % width > width - 4) continue;

      if (
        rowOfFour.every(
          (index) =>
            squares[index].style.backgroundImage === decidedColor && !isBlank
        )
      ) {
        score += 4;
        scoreDisplay.innerHTML = score;
        rowOfFour.forEach(
          (index) => (squares[index].style.backgroundImage = "")
        );
      }
    }
  }

  function checkColumnForFour() {
    for (let i = 0; i < width * (width - 3); i++) {
      let columnOfFour = [i, i + width, i + width * 2, i + width * 3];
      let decidedColor = squares[i].style.backgroundImage;
      const isBlank = decidedColor === "";

      if (
        columnOfFour.every(
          (index) =>
            squares[index].style.backgroundImage === decidedColor && !isBlank
        )
      ) {
        score += 4;
        scoreDisplay.innerHTML = score;
        columnOfFour.forEach(
          (index) => (squares[index].style.backgroundImage = "")
        );
      }
    }
  }

  function checkRowForThree() {
    for (let i = 0; i < width * width; i++) {
      let rowOfThree = [i, i + 1, i + 2];
      let decidedColor = squares[i].style.backgroundImage;
      const isBlank = decidedColor === "";

      if (i % width > width - 3) continue;

      if (
        rowOfThree.every(
          (index) =>
            squares[index].style.backgroundImage === decidedColor && !isBlank
        )
      ) {
        score += 3;
        scoreDisplay.innerHTML = score;
        rowOfThree.forEach(
          (index) => (squares[index].style.backgroundImage = "")
        );
      }
    }
  }

  function checkColumnForThree() {
    for (let i = 0; i < width * (width - 2); i++) {
      let columnOfThree = [i, i + width, i + width * 2];
      let decidedColor = squares[i].style.backgroundImage;
      const isBlank = decidedColor === "";

      if (
        columnOfThree.every(
          (index) =>
            squares[index].style.backgroundImage === decidedColor && !isBlank
        )
      ) {
        score += 3;
        scoreDisplay.innerHTML = score;
        columnOfThree.forEach(
          (index) => (squares[index].style.backgroundImage = "")
        );
      }
    }
  }

  // --- Game Loop ---
  window.setInterval(function () {
    checkRowForFour();
    checkColumnForFour();
    checkRowForThree();
    checkColumnForThree();
    moveIntoSquareBelow();
  }, 100);
});
