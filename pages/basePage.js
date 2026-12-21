export class BasePage {
  constructor(page) {
<<<<<<< HEAD
    this.page = page;
  }

  async open(path = '/') {
    await this.page.goto(path);
=======
    this.page = page
  }
  
   async open(path = '/') {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
>>>>>>> ac7002410c570b231f642e6c366cbb9c3b0fcc13
  }
}
