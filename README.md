Demo URL: [https://your-demo-url.com](https://your-demo-url.com)

### Usage

- The sliders on the left allow the user to change the dimensions of the cube.
- An attempt to move the width slider to a value greater than 60 will spawn a new cube that,

  - Has a width of 1 cm
  - Has the same height and depth as the previous cube
  - Has its own sliders and a random material - color

  This repeats for each subsequent cube.

- The dimensions are independent between cubes, so adjusting a slider for a cube does not affect the already existing cubes.
- An important detail is that, if a cube that already has a cube on its right has its width slider moved over 60 again, this will spawn a cube adjacent to it. It is possible to spawn an infinite number of cubes by just adjusting a single slider.
