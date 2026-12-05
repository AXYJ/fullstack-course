const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const helper = require('./test_helper')
const bcrypt = require('bcrypt')

const api = supertest(app)

const User = require('../models/user')

// Initialisation de la base données test
beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})
  
  const passwordHash = await bcrypt.hash('sekret', 10)
  const user = await new User({ username: 'root', passwordHash, user:'root' }).save()
  const blogs = helper.initialBlogs.map(b => ({ ...b, user: user._id }))
  await Blog.insertMany(blogs)
})

describe('when there is initially some blogs saved', () => {
  // Vérifiez que l'application de la liste de blogs renvoie le format JSON
  test('blogList are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  // Vérifiez que l'application de la liste de blogs renvoie le bon nombre d'articles de blog
  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')

    expect(response.body).toHaveLength(helper.initialBlogs.length)
  })

  // vérifie que la propriété d'identifiant unique des articles de blog est nommée id (4.9)
  test('unique id === id', async () => {
    const response = await api.get('/api/blogs')

    response.body.forEach(blog => {
      expect(blog.id).toBeDefined()
      expect(blog._id).toBeUndefined()
    })
  })
})


describe('addition of a new note', () => {

  let login

  beforeEach(async () => {
    await api
      .post('/api/users')
      .send({
        'username': 'test',
        'name': 'test test',
        'password': '1234'
      })
      .expect(201)
      .expect('Content-Type', /application\/json/)

    login = await api
      .post('/api/login')
      .send({
        'username': 'test',
        'password': '1234'
      })
  })

  // vérifie qu'une requête HTTP POST à l'URL /api/blogs crée avec succès un nouvel article de blog (4.10)
  test('Test du POST', async () => {
    const newBlog = {
      title: 'Canonical string reduction 2',
      author: 'Edsger W. Dijkstre',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Canonical_string_reduction_2.html',
      likes: 18,
    }

    await api
      .post('/api/blogs')
      .send(newBlog)
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(201)
      .expect('Content-Type', /application\/json/)


    const blogsAtEnd = await helper.blogsInDb()
    expect(blogsAtEnd).toHaveLength(helper.initialBlogs.length + 1)
    const titles = blogsAtEnd.map(b => b.title)
    expect(titles).toContain('Canonical string reduction 2')
  })

  // vérifie qu'une requête HTTP POST à l'URL /api/blogs sans token donne une erreur 401 sans créer de nouveau blog (4.23)
  test('Test du POST sans token', async () => {
    const newBlog = {
      title: 'Canonical string reduction 2',
      author: 'Edsger W. Dijkstre',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Canonical_string_reduction_2.html',
      likes: 18,
    }

    await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    expect(blogsAtEnd).toHaveLength(helper.initialBlogs.length)
  })

  // vérifie que si la propriété likes est manquante dans la requête, elle prendra par défaut la valeur 0 (4.11)
  test('Like vide prend 0', async () => {
    const newBlog = {
      title: 'Canonical string reduction 2',
      author: 'Edsger W. Dijkstre',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Canonical_string_reduction_2.html'
    }

    const response = await api
      .post('/api/blogs')
      .send(newBlog)
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    expect(response.body.likes).toBe(0)
  })

  // vérifie que si les propriétés title ou url sont manquantes dans les données de la requête, le backend répondra à la requête avec le code d'état 400 Bad Request. (4.12)
  test('fails with 400 if title is missing', async () => {
    const newBlog = { author: 'Edsger W. Dijkstra', url: 'http://example.com' }

    await api
      .post('/api/blogs')
      .send(newBlog)
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    expect(blogsAtEnd).toHaveLength(helper.initialBlogs.length)
  })

  test('fails with 400 if url is missing', async () => {
    const newBlog = { author: 'Edsger W. Dijkstra', title: 'No url' }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${login.body.token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    expect(blogsAtEnd).toHaveLength(helper.initialBlogs.length)
  })

})

describe('deletion of a blog', () => {
  
  let login

  beforeEach(async () => {
    login = await api
      .post('/api/login')
      .send({
        'username': 'root',
        'password': 'sekret'
      })
  })

  // vérifie qu'une requête HTTP DELETE à l'URL /api/blogs/:id supprime avec succès un article de blog (4.13)
  test('Test du Delete', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(204)

    const blogsAtEnd = await helper.blogsInDb()
    expect(blogsAtEnd).toHaveLength(helper.initialBlogs.length - 1)
    const ids = blogsAtEnd.map(b => b.id)
    expect(ids).not.toContain(blogToDelete.id)
  })
})

describe('update of a blog', () => {
  // vérifie qu'une requête HTTP PUT à l'URL /api/blogs/:id met à jour avec succès un article de blog (4.14)
  test('Test du Put', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToUpdate = blogsAtStart[0]

    const updatedBlog = { ...blogToUpdate, likes: blogToUpdate.likes + 1 }

    await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send(updatedBlog)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    const blogsAtEnd = await helper.blogsInDb()
    const blogAfter = blogsAtEnd.find(b => b.id === blogToUpdate.id)
    expect(blogAfter.likes).toBe(blogToUpdate.likes + 1)
  })
})

afterAll(async () => {
  await mongoose.connection.close()
})
