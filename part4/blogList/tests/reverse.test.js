const listHelper = require('../utils/list_helper')

describe('total likes', () => {
  const listWithOneBlog = [
    {
      _id: '5a422aa71b54a676234d17f8',
      title: 'Go To Statement Considered Harmful',
      author: 'Edsger W. Dijkstra',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
      likes: 5,
      __v: 0
    }
  ]

  test('of empty list is zero', () => {
    const result = listHelper.totalLikes([])
    expect(result).toBe(0)
  })

  test('when list has only one blog, equals the likes of that', () => {
    const result = listHelper.totalLikes(listWithOneBlog)
    expect(result).toBe(5)
  })

  test('of a bigger list is calculated right', () => {
    const result = listHelper.totalLikes([...listWithOneBlog, ...listWithOneBlog])
    expect(result).toBe(10)
  })
})

describe('most likes', () => {
  const listWithBlogs = [
    {
      _id: '5a422aa71b54a676234d17f8',
      title: 'Go To Statement Considered Harmful',
      author: 'Edsger W. Dijkstra',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
      likes: 5,
      __v: 0
    },
    {
      _id: '5a422aa71b54a676234d17f4',
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstra',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Canonical_string_reduction.html',
      likes: 12,
      __v: 0
    }
  ]

  test('of empty list is null', () => {
    expect(listHelper.favoriteBlog([])).toBe(null)
  })

  test('display the blog with most likes', () => {
    const result = listHelper.favoriteBlog(listWithBlogs)
    expect(result).toEqual({
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstra',
      likes: 12
    })
  })
})

describe('most blogs', () => {
  const listWithBlogs = [
    {
      _id: '5a422aa71b54a676234d17f4',
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstraae',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Canonical_string_reduction.html',
      likes: 12,
      __v: 0
    },
    {
      _id: '5a422aa71b54a676234d17f8',
      title: 'Go To Statement Considered Harmful',
      author: 'Edsger W. Dijkstra',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
      likes: 5,
      __v: 0
    },
    {
      _id: '5a422aa71b54a676234d15f8',
      title: 'Go To Statement Considered Harmful 2',
      author: 'Edsger W. Dijkstra',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful_2.html',
      likes: 8,
      __v: 0
    },
    
  ]

  test('of empty list is null', () => {
    expect(listHelper.mostBlogs([])).toBe(null)
  })

  test('display the author with most blogs', () => {
    const result = listHelper.mostBlogs(listWithBlogs)
    expect(result).toEqual({
      author: 'Edsger W. Dijkstra',
      blogs: 2
    })
  })
})

describe('most likes among most blogs', () => {
  const listWithBlogs = [
    {
      _id: '5a422aa71b54a676234d17f4',
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstraae',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Canonical_string_reduction.html',
      likes: 20,
      __v: 0
    },
    {
      _id: '5a422aa71b54a676234d17f8',
      title: 'Go To Statement Considered Harmful',
      author: 'Edsger W. Dijkstra',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
      likes: 5,
      __v: 0
    },
    {
      _id: '5a422aa71b54a676234d15f8',
      title: 'Go To Statement Considered Harmful 2',
      author: 'Edsger W. Dijkstra',
      url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful_2.html',
      likes: 8,
      __v: 0
    },
    
  ]

  test('of empty list is null', () => {
    expect(listHelper.mostLikes([])).toBe(null)
  })

  test('display the author with most likes', () => {
    const result = listHelper.mostLikes(listWithBlogs)
    expect(result).toEqual({
      author: 'Edsger W. Dijkstraae',
      likes: 20
    })
  })
})