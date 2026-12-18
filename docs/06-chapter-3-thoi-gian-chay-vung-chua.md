---
title: "CHAPTER 3 — Thời gian chạy vùng chứa"
---

# CHAPTER 3 — Thời gian chạy vùng chứa

Kubernetes là một bộ điều phối container.  Tuy nhiên, bản thân Kubernetes không biết cách tạo, khởi động và dừng các container. Thay vào đó, nó ủy quyền các hoạt động này cho một thành phần có thể cắm được gọi là *thời gian chạy vùng chứa*. Thời gian chạy vùng chứa là một phần mềm tạo và quản lý vùng chứa trên nút cụm. Trong Linux, thời gian chạy vùng chứa sử dụng một tập hợp các nguyên hàm hạt nhân như nhóm điều khiển (cgroup) và không gian tên để sinh ra một quy trình từ hình ảnh vùng chứa. Về bản chất, Kubernetes và cụ thể hơn là kubelet, hoạt động cùng với thời gian chạy container để chạy các container. Như chúng ta đã thảo luận trong Chương 1, các tổ chức xây dựng nền tảng trên Kubernetes phải đối mặt với nhiều lựa chọn. Thời gian chạy vùng chứa nào sẽ sử dụng là một trong những lựa chọn như vậy. Sự lựa chọn thật tuyệt vời vì nó cho phép bạn tùy chỉnh nền tảng theo nhu cầu của mình, cho phép đổi mới và các trường hợp sử dụng nâng cao mà có thể không thực hiện được. Tuy nhiên, do tính chất cơ bản của thời gian chạy container, tại sao Kubernetes không cung cấp cách triển khai? Tại sao nó chọn cung cấp một giao diện có thể cắm được và chuyển trách nhiệm sang thành phần khác? Để trả lời những câu hỏi này, chúng ta sẽ nhìn lại và xem xét ngắn gọn lịch sử của các container và cách chúng ta đến được đây. Đầu tiên chúng ta sẽ thảo luận về sự ra đời của container và cách chúng thay đổi bối cảnh phát triển phần mềm. Rốt cuộc, Kubernetes có lẽ sẽ không tồn tại nếu không có chúng.  Sau đó, chúng ta sẽ thảo luận về Sáng kiến Vùng chứa Mở (OCI), xuất phát từ nhu cầu tiêu chuẩn hóa xung quanh thời gian chạy, hình ảnh và công cụ khác của vùng chứa. Chúng ta sẽ xem xét các thông số kỹ thuật của OCI và cách chúng liên quan đến Kubernetes.  Sau OCI, chúng ta sẽ thảo luận về Giao diện thời gian chạy vùng chứa (CRI) dành riêng cho Kubernetes.  CRI là cầu nối giữa kubelet và thời gian chạy container. Nó chỉ định giao diện mà thời gian chạy vùng chứa phải triển khai để tương thích với Kubernetes. Cuối cùng, chúng ta sẽ thảo luận về cách chọn thời gian chạy cho nền tảng của bạn và xem xét các tùy chọn có sẵn trong hệ sinh thái Kubernetes.

## Sự xuất hiện của container

Nhóm kiểm soát (cgroups) và không gian tên là những thành phần chính cần thiết để triển khai vùng chứa. Các nhóm áp đặt các giới hạn về lượng tài nguyên mà một quy trình có thể sử dụng (ví dụ: CPU, bộ nhớ, v.v.), trong khi các không gian tên kiểm soát những gì quy trình có thể nhìn thấy (ví dụ: gắn kết, quy trình, giao diện mạng, v.v.). Cả hai nguyên thủy này đều có trong nhân Linux từ năm 2008. Thậm chí còn sớm hơn trong trường hợp không gian tên. Vậy tại sao container, như chúng ta biết ngày nay, lại trở nên phổ biến nhiều năm sau đó? Để trả lời câu hỏi này, trước tiên chúng ta cần xem xét môi trường xung quanh ngành công nghiệp phần mềm và CNTT vào thời điểm đó. Yếu tố đầu tiên cần nghĩ tới là độ phức tạp của ứng dụng.  Các nhà phát triển ứng dụng đã xây dựng các ứng dụng sử dụng kiến trúc hướng dịch vụ và thậm chí còn bắt đầu sử dụng các dịch vụ vi mô. Những kiến trúc này mang lại nhiều lợi ích khác nhau cho các tổ chức, chẳng hạn như khả năng bảo trì, khả năng mở rộng và năng suất.  Tuy nhiên, chúng cũng dẫn đến sự bùng nổ về số lượng thành phần tạo nên một ứng dụng.  Các ứng dụng có ý nghĩa có thể dễ dàng liên quan đến hàng tá dịch vụ, có khả năng được viết bằng nhiều ngôn ngữ.  Như bạn có thể tưởng tượng, việc phát triển và vận chuyển các ứng dụng này đã (và tiếp tục) phức tạp.  Một yếu tố khác cần nhớ là phần mềm nhanh chóng trở thành điểm khác biệt trong kinh doanh.  Bạn có thể cung cấp các tính năng mới càng nhanh thì dịch vụ của bạn càng có tính cạnh tranh.  Có khả năng triển khai phần mềm một cách đáng tin cậy là chìa khóa của một doanh nghiệp. Cuối cùng, sự xuất hiện của đám mây công cộng như một môi trường lưu trữ là một yếu tố quan trọng khác. Các nhà phát triển và nhóm vận hành phải đảm bảo rằng các ứng dụng hoạt động giống nhau trên mọi môi trường, từ máy tính xách tay của nhà phát triển đến máy chủ sản xuất chạy trong trung tâm dữ liệu của người khác. Ghi nhớ những thách thức này, chúng ta có thể thấy môi trường đã chín muồi cho sự đổi mới như thế nào. Nhập Docker. Docker đã tạo ra các container có thể tiếp cận được với đại chúng. Họ đã xây dựng một bản tóm tắt cho phép các nhà phát triển xây dựng và chạy các vùng chứa bằng CLI dễ sử dụng. Thay vì các nhà phát triển phải biết các cấu trúc hạt nhân cấp thấp cần thiết để tận dụng công nghệ vùng chứa, tất cả những gì họ phải làm là nhập `docker run` vào thiết bị đầu cuối của mình.

Mặc dù không phải là câu trả lời cho tất cả các vấn đề của chúng tôi nhưng các container đã cải thiện nhiều giai đoạn trong vòng đời phát triển phần mềm. Đầu tiên, các thùng chứa và hình ảnh thùng chứa cho phép các nhà phát triển mã hóa môi trường của ứng dụng.  Các nhà phát triển không còn phải vật lộn với các phần phụ thuộc ứng dụng bị thiếu hoặc không khớp nữa. Thứ hai, các vùng chứa đã tác động đến việc thử nghiệm bằng cách cung cấp các môi trường có thể tái tạo cho các ứng dụng thử nghiệm. Cuối cùng, các container giúp triển khai phần mềm vào sản xuất dễ dàng hơn. Miễn là có Docker Engine trong môi trường sản xuất, ứng dụng có thể được triển khai với ít trở ngại nhất. Nhìn chung, các container đã giúp các tổ chức chuyển phần mềm từ con số 0 sang sản xuất theo cách lặp lại và hiệu quả hơn.

Sự ra đời của vùng chứa cũng đã sinh ra một hệ sinh thái phong phú với đầy đủ các công cụ khác nhau, thời gian chạy của vùng chứa, cơ quan đăng ký hình ảnh vùng chứa, v.v. Hệ sinh thái này được đón nhận nồng nhiệt nhưng lại đặt ra một thách thức mới: Làm cách nào để đảm bảo rằng tất cả các giải pháp vùng chứa này đều tương thích với nhau? Xét cho cùng, việc đảm bảo tính đóng gói và tính di động là một trong những lợi ích chính của container. Để giải quyết thách thức này và cải thiện việc áp dụng các container, ngành này đã cùng nhau hợp tác về một đặc tả nguồn mở dưới sự bảo trợ của Quỹ Linux: Sáng kiến Container Mở.

## Sáng kiến container mở

Khi container tiếp tục trở nên phổ biến trong toàn ngành, rõ ràng là cần phải có các tiêu chuẩn và thông số kỹ thuật để đảm bảo sự thành công của phong trào container. Sáng kiến Container Mở (OCI) là một dự án nguồn mở được thành lập vào năm 2015 để cộng tác về các thông số kỹ thuật xung quanh các container. Những người sáng lập đáng chú ý của sáng kiến này bao gồm Docker, công ty đã tặng runc cho OCI và CoreOS, công ty đã thúc đẩy thời gian chạy container bằng rkt.

OCI bao gồm ba thông số kỹ thuật: đặc tả thời gian chạy OCI, đặc tả hình ảnh OCI và đặc tả phân phối OCI. Các thông số kỹ thuật này cho phép phát triển và đổi mới xung quanh các vùng chứa và nền tảng vùng chứa như Kubernetes. Hơn nữa, OCI nhằm mục đích cho phép người dùng cuối sử dụng các thùng chứa theo cách di động và có khả năng tương tác, cho phép họ di chuyển giữa các sản phẩm và giải pháp dễ dàng hơn khi cần thiết.

Trong các phần sau, chúng ta sẽ khám phá thông số kỹ thuật về thời gian chạy và hình ảnh.  Chúng ta sẽ không đi sâu vào đặc tả phân phối vì nó chủ yếu liên quan đến các cơ quan đăng ký hình ảnh vùng chứa.

### Đặc tả thời gian chạy OCI

Đặc tả thời gian chạy OCI xác định cách khởi tạo và chạy các vùng chứa theo kiểu tương thích với OCI. Đầu tiên, đặc tả mô tả sơ đồ cấu hình của vùng chứa. Lược đồ bao gồm các thông tin như hệ thống tệp gốc của vùng chứa, lệnh chạy, các biến môi trường, người dùng và nhóm sẽ sử dụng, giới hạn tài nguyên, v.v. Đoạn mã sau đây là ví dụ rút gọn của tệp cấu hình vùng chứa thu được từ đặc tả thời gian chạy OCI:

```
{
    "ociVersion": "1.0.1",
    "process": {
        "terminal": true,
        "user": {
            "uid": 1,
            "gid": 1,
            "additionalGids": [
```

**The Open Container Initiative** **|** **65**

```
                5,
                6
            ]
        },
        "args": [
            "sh"
        ],
        "env": [
            "PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
            "TERM=xterm"
        ],
        "cwd": "/",
        ...
    },
    ...
    "mounts": [
        {
            "destination": "/proc",
            "type": "proc",
            "source": "proc"
        },
    ...
    },
    ...
}
```

Đặc tả thời gian chạy cũng xác định các hoạt động mà thời gian chạy vùng chứa phải hỗ trợ. Các hoạt động này bao gồm tạo, bắt đầu, hủy, xóa và trạng thái (cung cấp thông tin về trạng thái của vùng chứa). Ngoài các hoạt động, thông số thời gian chạy còn mô tả vòng đời của vùng chứa và cách nó tiến triển qua các giai đoạn khác nhau. Các giai đoạn của vòng đời là (1) `creating`, hoạt động khi thời gian chạy vùng chứa đang tạo vùng chứa; (2) `created`, là khi bộ thực thi đã hoàn thành thao tác `create`; (3)`running`, đó là khi tiến trình vùng chứa đã bắt đầu và đang chạy; và (4)`stopped`, đó là khi quá trình chứa đã kết thúc.

Dự án OCI cũng chứa *runc*, thời gian chạy vùng chứa cấp thấp triển khai đặc tả thời gian chạy OCI.  Các thời gian chạy vùng chứa cấp cao hơn khác như Docker, containerd và CRI-O sử dụng runc để tạo ra các vùng chứa theo thông số OCI, như trong Hình 3-1. Việc tận dụng runc cho phép thời gian chạy của vùng chứa tập trung vào các tính năng cấp cao hơn như kéo hình ảnh, định cấu hình mạng, xử lý bộ nhớ, v.v. trong khi tuân thủ thông số thời gian chạy OCI.

![Hình](/img/p089-20.jpg)

*Hình 3-1. Docker Engine, containerd và các thời gian chạy khác sử dụng runc để tạo* *ra các container theo thông số OCI.*

### Đặc điểm hình ảnh OCI

Đặc tả hình ảnh OCI tập trung vào hình ảnh vùng chứa.  Thông số kỹ thuật xác định một bảng kê khai, một chỉ mục hình ảnh tùy chọn, một tập hợp các lớp hệ thống tệp và cấu hình.  Tệp kê khai hình ảnh mô tả hình ảnh.  Nó bao gồm một con trỏ tới cấu hình của hình ảnh, danh sách các lớp hình ảnh và bản đồ chú thích tùy chọn. Sau đây là một ví dụ về bảng kê khai thu được từ đặc tả hình ảnh OCI:

```
{
  "schemaVersion": 2,
  "config": {
    "mediaType": "application/vnd.oci.image.config.v1+json",
    "size": 7023,
    "digest": "sha256:b5b2b2c507a0944348e0303114d8d93aaaa081732b86451d9bce1f4..."
  },
  "layers": [
    {
      "mediaType": "application/vnd.oci.image.layer.v1.tar+gzip",
      "size": 32654,
      "digest": "sha256:9834876dcfb05cb167a5c24953eba58c4ac89b1adf57f28f2f9d0..."
    },
    {
      "mediaType": "application/vnd.oci.image.layer.v1.tar+gzip",
      "size": 16724,
      "digest": "sha256:3c3a4604a545cdc127456d94e421cd355bca5b528f4a9c1905b15..."
    },
    {
      "mediaType": "application/vnd.oci.image.layer.v1.tar+gzip",
      "size": 73109,
      "digest": "sha256:ec4b8955958665577945c89419d1af06b5f7636b4ac3da7f12184..."
    }
  ],
  "annotations": {
    "com.example.key1": "value1",
    "com.example.key2": "value2"
  }
}
```

**The Open Container Initiative** **|** **67** *chỉ mục hình ảnh* là một bảng kê khai cấp cao nhất cho phép tạo các hình ảnh vùng chứa đa nền tảng. Chỉ mục hình ảnh chứa các con trỏ tới từng bảng kê khai dành riêng cho nền tảng. Sau đây là một chỉ số ví dụ thu được từ đặc tả. Lưu ý cách chỉ mục trỏ đến hai tệp kê khai khác nhau, một cho `ppc64le/linux` và một cho `amd64/linux`:

```
{
  "schemaVersion": 2,
  "manifests": [
    {
      "mediaType": "application/vnd.oci.image.manifest.v1+json",
      "size": 7143,
      "digest": "sha256:e692418e4cbaf90ca69d05a66403747baa33ee08806650b51fab...",
      "platform": {
        "architecture": "ppc64le",
        "os": "linux"
      }
    },
    {
      "mediaType": "application/vnd.oci.image.manifest.v1+json",
      "size": 7682,
      "digest": "sha256:5b0bcabd1ed22e9fb1310cf6c2dec7cdef19f0ad69efa1f392e9...",
      "platform": {
        "architecture": "amd64",
        "os": "linux"
      }
    }
  ],
  "annotations": {
    "com.example.key1": "value1",
    "com.example.key2": "value2"
  }
}
```

Mỗi tệp kê khai hình ảnh OCI đều tham chiếu đến cấu hình hình ảnh vùng chứa. Cấu hình bao gồm điểm vào của hình ảnh, lệnh, thư mục làm việc, các biến môi trường, v.v. Thời gian chạy vùng chứa sử dụng cấu hình này khi khởi tạo vùng chứa từ hình ảnh. Đoạn mã sau hiển thị cấu hình của hình ảnh vùng chứa, với một số trường bị xóa để ngắn gọn:

```
{
  "architecture": "amd64",
  "config": {
    ...
    "ExposedPorts": {
      "53/tcp": {},
      "53/udp": {}
    },
    "Tty": false,
    "OpenStdin": false,
    "StdinOnce": false,
```

```
    "Env": [
      "PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
    ],
    "Cmd": null,
    "Image": "sha256:7ccecf40b555e5ef2d8d3514257b69c2f4018c767e7a20dbaf4733...",
    "Volumes": null,
    "WorkingDir": "",
    "Entrypoint": [
      "/coredns"
    ],
    "OnBuild": null,
    "Labels": null
  },
  "created": "2020-01-28T19:16:47.907002703Z",
  ...
```

Thông số hình ảnh OCI cũng mô tả cách tạo và quản lý các lớp hình ảnh vùng chứa. Các lớp về cơ bản là các kho lưu trữ TAR bao gồm các tệp và thư mục.  Đặc tả xác định các loại phương tiện khác nhau cho các lớp, bao gồm các lớp không nén, các lớp được nén và các lớp không thể phân phối. Mỗi lớp được xác định duy nhất bằng một bản tóm tắt, thường là tổng SHA256 của nội dung của lớp. Như chúng ta đã thảo luận trước đây, tệp kê khai hình ảnh vùng chứa tham chiếu một hoặc nhiều lớp. Các tài liệu tham khảo sử dụng thông báo SHA256 để trỏ đến một lớp cụ thể. Hệ thống tệp hình ảnh vùng chứa cuối cùng là kết quả của việc áp dụng từng lớp, như được liệt kê trong tệp kê khai. Đặc tả hình ảnh OCI rất quan trọng vì nó đảm bảo rằng hình ảnh vùng chứa có thể di chuyển được trên các công cụ và nền tảng dựa trên vùng chứa khác nhau.  Thông số kỹ thuật này cho phép phát triển các công cụ xây dựng hình ảnh khác nhau, chẳng hạn như kaniko và Buildah cho các bản dựng bộ chứa không gian người dùng, Jib cho các bộ chứa dựa trên Java và Cloud Native Buildpacks cho các bản dựng tự động và hợp lý.  (Chúng ta sẽ khám phá một số công cụ này trong Chương 15). Nhìn chung, thông số kỹ thuật này đảm bảo rằng Kubernetes có thể chạy container image bất kể công cụ nào được sử dụng để xây dựng chúng.

## Giao diện thời gian chạy vùng chứa

Như chúng ta đã thảo luận trong các chương trước, Kubernetes cung cấp nhiều điểm mở rộng cho phép bạn xây dựng nền tảng ứng dụng riêng. Một trong những điểm mở rộng quan trọng nhất là Giao diện thời gian chạy vùng chứa (CRI). CRI được giới thiệu trong Kubernetes v1.5 như một nỗ lực nhằm kích hoạt hệ sinh thái đang phát triển của các thời gian chạy container, bao gồm rkt của CoreOS và các thời gian chạy dựa trên hypervisor như Clear Container của Intel, sau này trở thành Kata Containers.

Trước CRI, việc bổ sung hỗ trợ cho thời gian chạy vùng chứa mới đòi hỏi phải có bản phát hành Kubernetes mới và kiến thức sâu sắc về cơ sở mã Kubernetes. Sau khi CRI được thiết lập, các nhà phát triển thời gian chạy vùng chứa có thể chỉ cần tuân thủ giao diện để đảm bảo khả năng tương thích của thời gian chạy với Kubernetes.

**The Container Runtime Interface** **|** **69**

Nhìn chung, mục tiêu của CRI là trừu tượng hóa các chi tiết triển khai của thời gian chạy vùng chứa khỏi Kubernetes, cụ thể hơn là kubelet. Đây là một ví dụ cổ điển về nguyên tắc đảo ngược sự phụ thuộc.  Kubelet đã phát triển từ việc có mã dành riêng cho thời gian chạy vùng chứa và các câu lệnh if rải rác khắp nơi thành một triển khai gọn gàng hơn dựa trên giao diện. Do đó, CRI làm giảm độ phức tạp của việc triển khai kubelet đồng thời làm cho nó có khả năng mở rộng và kiểm thử tốt hơn. Đây là tất cả những phẩm chất quan trọng của phần mềm được thiết kế tốt.

CRI được triển khai bằng gRPC và Bộ đệm giao thức. Giao diện xác định hai dịch vụ: *RuntimeService* và *ImageService*. Kubelet tận dụng các dịch vụ này để tương tác với thời gian chạy của container. RuntimeService chịu trách nhiệm cho tất cả các hoạt động liên quan đến Pod, bao gồm tạo Pod, khởi động và dừng vùng chứa, xóa Pod, v.v. ImageService liên quan đến các hoạt động của hình ảnh vùng chứa, bao gồm liệt kê, kéo và xóa hình ảnh vùng chứa khỏi nút.

Mặc dù chúng ta có thể trình bày chi tiết các API của cả RuntimeService và ImageService trong chương này, nhưng sẽ hữu ích hơn khi hiểu luồng của hoạt động có lẽ là quan trọng nhất trong Kubernetes: khởi động Pod trên một nút.  Vì vậy, hãy cùng khám phá sự tương tác giữa kubelet và thời gian chạy container thông qua CRI trong phần sau.

### Bắt đầu một nhóm

Các mô tả sau đây dựa trên Kubernetes v1.18.2 và containerd v1.3.4.  Các thành phần này sử dụng phiên bản v1alpha2 của CRI.

Sau khi Pod được lên lịch trên một nút, kubelet sẽ hoạt động cùng với thời gian chạy vùng chứa để khởi động Pod. Như đã đề cập, kubelet tương tác với thời gian chạy container thông qua CRI. Trong trường hợp này, chúng ta sẽ khám phá sự tương tác giữa kube-let và plug-in CRI được chứa.

Trình cắm CRI được chứa sẽ khởi động máy chủ gRPC lắng nghe trên ổ cắm Unix. Theo mặc định, ổ cắm này được đặt tại  */run/containerd/containerd.sock*.  Kubelet được cấu hình để tương tác với containerd thông qua socket này bằng cờ dòng lệnh `container-runtime` và `container-runtime-endpoint`:

```
/usr/bin/kubelet
  --container-runtime=remote
  --container-runtime-endpoint=/run/containerd/containerd.sock
  ... other flags here ...
```

Để khởi động Pod, trước tiên kubelet tạo hộp cát Pod bằng phương thức `RunPodSandbox` của RuntimeService. Vì Pod bao gồm một hoặc nhiều vùng chứa nên trước tiên phải tạo hộp cát để thiết lập không gian tên mạng Linux

(trong số những thứ khác) để tất cả các vùng chứa chia sẻ. Khi gọi phương thức này, kube-let sẽ gửi siêu dữ liệu và cấu hình đến vùng chứa, bao gồm tên của Pod, ID duy nhất, Không gian tên Kubernetes, cấu hình DNS, v.v. Khi thời gian chạy vùng chứa tạo hộp cát, thời gian chạy sẽ phản hồi bằng ID hộp cát Pod mà kubelet sử dụng để tạo vùng chứa trong hộp cát.

Sau khi có sandbox, kubelet sẽ kiểm tra xem hình ảnh vùng chứa có trên nút hay không bằng phương thức `ImageStatus` của ImageService. Phương thức `ImageStatus` trả về thông tin về hình ảnh. Khi không có hình ảnh, phương thức trả về null và kubelet tiến hành kéo hình ảnh. Kubelet sử dụng phương thức `PullImage` của ImageService để kéo image khi cần thiết. Sau khi bộ thực thi kéo hình ảnh, nó sẽ phản hồi bằng thông báo SHA256 của hình ảnh mà kubelet sau đó sẽ sử dụng để tạo vùng chứa.

Sau khi tạo sandbox và kéo image, kubelet tạo các thùng chứa trong sandbox bằng phương thức `CreateContainer` của RuntimeService. Kube-let cung cấp ID hộp cát và cấu hình vùng chứa cho thời gian chạy vùng chứa.  Cấu hình vùng chứa bao gồm tất cả thông tin mà bạn có thể mong đợi, bao gồm bản tóm tắt hình ảnh vùng chứa, lệnh và đối số, biến môi trường, gắn ổ đĩa, v.v. Trong quá trình tạo, thời gian chạy vùng chứa sẽ tạo ra một ID vùng chứa mà sau đó nó sẽ chuyển trở lại kubelet. ID này là ID bạn nhìn thấy trong trường trạng thái của Pod trong trạng thái vùng chứa:

```
containerStatuses:
  - containerID: containerd://0018556b01e1662c5e7e2dcddb2bb09d0edff6cf6933...
    image: docker.io/library/nginx:latest
```

Sau đó, kubelet tiến hành khởi động container bằng phương thức `StartContainer` của RuntimeService. Khi gọi phương thức này, nó sử dụng ID container mà nó nhận được từ thời gian chạy container.

Và thế là xong!  Trong phần này, chúng ta đã tìm hiểu cách kubelet tương tác với thời gian chạy container bằng CRI.  Chúng tôi đã xem xét cụ thể các phương thức gRPC được gọi khi khởi động một Pod, bao gồm các phương thức trên ImageService và RuntimeService. Cả hai dịch vụ CRI này đều cung cấp các phương thức bổ sung mà kubelet sử dụng để hoàn thành các tác vụ khác. Bên cạnh các phương thức quản lý Pod và container (tức là CRUD), CRI cũng xác định các phương thức để thực thi lệnh bên trong một container (`Exec` và `ExecSync`), gắn vào một container (`Attach`), chuyển tiếp một cổng container cụ thể (`PortForward`) và các phương thức khác.

**The Container Runtime Interface** **|** **71**

## Chọn thời gian chạy

Với sự sẵn có của CRI, các nhóm nền tảng có được sự lựa chọn linh hoạt khi nói đến thời gian chạy của vùng chứa. Tuy nhiên, thực tế là trong vài năm qua, thời gian chạy của container đã trở thành một chi tiết triển khai.  Nếu bạn đang sử dụng bản phân phối Kubernetes hoặc tận dụng dịch vụ Kubernetes được quản lý, thời gian chạy vùng chứa rất có thể sẽ được chọn cho bạn.  Đây là trường hợp ngay cả đối với các dự án cộng đồng như API cụm, cung cấp hình ảnh nút được tạo sẵn bao gồm thời gian chạy vùng chứa.

Như đã nói, nếu bạn có tùy chọn chọn thời gian chạy hoặc có trường hợp sử dụng cho thời gian chạy chuyên biệt (ví dụ: thời gian chạy dựa trên VM), bạn nên được trang bị thông tin để đưa ra quyết định đó.  Trong phần này, chúng tôi sẽ thảo luận về những điều bạn nên cân nhắc khi chọn thời gian chạy vùng chứa.

Câu hỏi đầu tiên chúng tôi muốn hỏi khi trợ giúp các tổ chức trong lĩnh vực này là họ có kinh nghiệm với thời gian chạy vùng chứa nào.  Trong hầu hết các trường hợp, các tổ chức có lịch sử lâu dài với các container đều đang sử dụng Docker và quen thuộc với chuỗi công cụ cũng như trải nghiệm người dùng của Docker. Mặc dù Kubernetes hỗ trợ Docker nhưng chúng tôi không khuyến khích sử dụng nó vì nó có một bộ khả năng mở rộng mà Kubernetes không cần, chẳng hạn như xây dựng hình ảnh, tạo mạng container, v.v. Nói cách khác, daemon Docker hoàn chỉnh quá nặng hoặc cồng kềnh đối với mục đích của Kubernetes.  Tin vui là Docker sử dụng container ẩn, một trong những thời gian chạy container phổ biến nhất trong cộng đồng. Nhược điểm là các nhà khai thác nền tảng phải tìm hiểu CLI được chứa.

Một cân nhắc khác cần thực hiện là sự sẵn có của hỗ trợ.  Tùy thuộc vào nơi bạn lấy Kubernetes từ đâu, bạn có thể nhận được hỗ trợ cho thời gian chạy vùng chứa. Các bản phân phối Kubernetes như Tanzu Kubernetes Grid của VMware, Open-Shift của RedHat và các bản phân phối khác thường gửi thời gian chạy vùng chứa cụ thể.  Bạn nên kiên trì lựa chọn đó trừ khi bạn có lý do cực kỳ thuyết phục để không làm vậy. Trong trường hợp đó, hãy đảm bảo rằng bạn hiểu ý nghĩa hỗ trợ của việc sử dụng thời gian chạy vùng chứa khác. Liên quan chặt chẽ đến hoạt động hỗ trợ là kiểm tra tính tuân thủ của thời gian chạy vùng chứa.  Dự án Kubernetes, cụ thể là Nhóm lợi ích đặc biệt của nút (sig-node), xác định một bộ kiểm tra xác thực CRI và kiểm tra sự phù hợp của nút để đảm bảo thời gian chạy của vùng chứa tương thích và hoạt động như mong đợi.  Các thử nghiệm này là một phần của mọi bản phát hành Kubernetes và một số thời gian chạy có thể có phạm vi bao phủ rộng hơn các thời gian chạy khác. Như bạn có thể tưởng tượng, phạm vi kiểm thử càng nhiều thì càng tốt, vì mọi vấn đề về thời gian chạy đều được phát hiện trong quá trình phát hành Kubernetes.  Cộng đồng cung cấp tất cả các thử nghiệm và kết quả thông qua Lưới thử nghiệm Kubernetes.  Khi chọn thời gian chạy, bạn nên xem xét các thử nghiệm tuân thủ của thời gian chạy vùng chứa và rộng hơn là mối quan hệ của thời gian chạy với dự án Kubernetes tổng thể.

Cuối cùng, bạn nên xác định xem khối lượng công việc của mình có cần đảm bảo cách ly mạnh hơn so với khối lượng công việc do bộ chứa Linux cung cấp hay không. Mặc dù ít phổ biến hơn nhưng vẫn có những trường hợp sử dụng yêu cầu cách ly ở cấp độ VM cho khối lượng công việc, chẳng hạn như thực thi mã không đáng tin cậy hoặc chạy các ứng dụng yêu cầu đảm bảo nhiều bên thuê mạnh mẽ. Trong những trường hợp này, bạn có thể tận dụng các thời gian chạy chuyên dụng như Kata Container.

Bây giờ chúng ta đã thảo luận về những điều bạn nên cân nhắc khi chọn thời gian chạy, hãy cùng xem xét các thời gian chạy vùng chứa phổ biến nhất: Docker, containerd và CRI-O. Chúng ta cũng sẽ khám phá Kata Container để hiểu cách chúng ta có thể chạy Pod trong VM thay vì Linux Container. Cuối cùng, mặc dù không phải là thời gian chạy vùng chứa hoặc thành phần triển khai CRI, nhưng chúng ta sẽ tìm hiểu về Virtual Kubelet vì nó cung cấp một cách khác để chạy khối lượng công việc trên Kubernetes. **Docker** Kubernetes hỗ trợ Docker Engine dưới dạng thời gian chạy container thông qua miếng đệm CRI được gọi là  *dockershim*.  Shim là một thành phần được tích hợp trong kubelet.  Về cơ bản, nó là một máy chủ gRPC triển khai các dịch vụ CRI mà chúng tôi đã mô tả trước đó trong chương này.  Cần có miếng chêm vì Docker Engine không triển khai CRI. Thay vì đặt biệt danh cho tất cả các đường dẫn mã kubelet để hoạt động với cả CRI và Docker Engine, dockershim đóng vai trò như một mặt tiền mà kubelet có thể sử dụng để giao tiếp với Docker thông qua CRI. Dockershim xử lý việc dịch giữa các lệnh gọi CRI sang các lệnh gọi API của Docker Engine.  Hình 3-2 mô tả cách kubelet tương tác với Docker thông qua miếng chêm.

![Hình](/img/p095-21.jpg)

*Hình 3-2. Tương tác giữa kubelet và Docker Engine thông qua dockershim.*

Như chúng tôi đã đề cập trước đó trong chương, Docker tận dụng tối đa container. Do đó, các lệnh gọi API đến từ kubelet cuối cùng sẽ được chuyển tiếp đến containerd, nơi khởi động các container.  Cuối cùng, container được sinh ra nằm dưới container chứ không phải Docker daemon:

```
systemd
  └─containerd
      └─containerd-shim -namespace moby -workdir ...
          └─nginx
              └─nginx
```

Từ góc độ khắc phục sự cố, bạn có thể sử dụng Docker CLI để liệt kê và kiểm tra các vùng chứa đang chạy trên một nút nhất định.  Mặc dù Docker không có khái niệm về Pod, nhưng dockershim mã hóa Kubernetes Namespace, Pod name và Pod ID

**Choosing a Runtime** **|** **73** vào tên của container. Ví dụ: danh sách sau đây hiển thị các vùng chứa thuộc về Pod có tên là `nginx` trong không gian tên `default`. Vùng chứa cơ sở hạ tầng Pod (còn gọi là vùng tạm dừng) là vùng có tiền tố `k8s_POD_` trong tên:

```
$ docker ps --format='{{.ID}}\t{{.Names}}' | grep nginx_default
3c8c01f47424
             k8s_nginx_nginx_default_6470b3d3-87a3-499c-8562-d59ba27bced5_3
c34ad8d80c4d
             k8s_POD_nginx_default_6470b3d3-87a3-499c-8562-d59ba27bced5_3
```

Bạn cũng có thể sử dụng CLI của container, `ctr`, để kiểm tra các container, mặc dù kết quả đầu ra không thân thiện với người dùng như đầu ra CLI của Docker. Docker Engine sử dụng không gian tên container được gọi là `moby`:

```
$ ctr --namespace moby containers list
CONTAINER                    IMAGE    RUNTIME
07ba23a409f31bec7f163a...    -        io.containerd.runtime.v1.linux
0bfc5a735c213b9b296dad...    -        io.containerd.runtime.v1.linux
2d1c9cb39c674f75caf595...    -        io.containerd.runtime.v1.linux
...
```

Cuối cùng, bạn có thể sử dụng `crictl` nếu có trên nút.  Tiện ích `crictl` là một công cụ dòng lệnh được phát triển bởi cộng đồng Kubernetes.  Nó là một ứng dụng khách CLI để tương tác với thời gian chạy của vùng chứa qua CRI.  Mặc dù Docker không triển khai CRI, bạn có thể sử dụng `crictl` với ổ cắm Unix dockershim:

```
$ crictl --runtime-endpoint unix:///var/run/dockershim.sock ps --name nginx
CONTAINER ID   IMAGE                CREATED        STATE    NAME   POD ID
07ba23a409f31  nginx@sha256:b0a...  3 seconds ago  Running  nginx  ea179944...
```

**thùng chứa** containerd có lẽ là thời gian chạy container phổ biến nhất mà chúng tôi gặp phải khi xây dựng nền tảng dựa trên Kubernetes trong lĩnh vực này. Tại thời điểm viết bài, containerd là thời gian chạy vùng chứa mặc định trong hình ảnh nút dựa trên API cụm và có sẵn trên nhiều dịch vụ Kubernetes được quản lý khác nhau (ví dụ: AKS, EKS và GKE). Thời gian chạy của vùng chứa trong vùng chứa triển khai CRI thông qua trình cắm CRI trong vùng chứa. Plug-in CRI là một plug-in container gốc có sẵn kể từ containererd v1.1 và được bật theo mặc định.  containerd hiển thị các API gRPC của nó qua ổ cắm Unix tại */run/containerd/containerd.sock*. Kubelet sử dụng socket này để tương tác với containerd khi chạy Pod, như được mô tả trong Hình 3-3.

![Hình](/img/p096-22.jpg)

*Hình 3-3. Tương tác giữa kubelet và container thông qua plug-in CRI trong* *container.*

Cây quy trình của các vùng chứa được sinh ra trông giống hệt như cây quy trình khi sử dụng Docker Engine. Điều này được mong đợi vì Docker Engine sử dụng containererd để quản lý các container:

```
systemd
  └─containerd
      └─containerd-shim -namespace k8s.io -workdir ...
          └─nginx
              └─nginx
```

Để kiểm tra vùng chứa trên một nút, bạn có thể sử dụng `ctr`, CLI của vùng chứa. Ngược lại với Docker, các container do Kubernetes quản lý nằm trong một namespace container có tên là `k8s.io` thay vì `moby`:

```
$ ctr --namespace k8s.io containers ls | grep nginx
c85e47fa...    docker.io/library/nginx:latest    io.containerd.runtime.v1.linux
```

Bạn cũng có thể sử dụng `crictl` CLI để tương tác với containerd thông qua ổ cắm unix containerd:

```
$ crictl --runtime-endpoint unix:///run/containerd/containerd.sock ps
  --name nginx
CONTAINER ID    IMAGE          CREATED         STATE      NAME   POD ID
c85e47faf3616   4bb46517cac39  39 seconds ago  Running    nginx  73caea404b92a
```

**CRI-O** CRI-O là thời gian chạy container được thiết kế dành riêng cho Kubernetes. Như bạn có thể đoán ngay từ cái tên, đây là một triển khai của CRI.  Do đó, trái ngược với Docker và containerd, nó không phục vụ cho các mục đích sử dụng bên ngoài Kubernetes. Tại thời điểm viết bài, một trong những ứng dụng chính của thời gian chạy vùng chứa CRI-O là nền tảng RedHat OpenShift.

Tương tự như containerd, CRI-O hiển thị CRI trên ổ cắm Unix. Kubelet sử dụng socket, thường nằm ở  */var/run/crio/crio.sock*, để tương tác với CRI-O. Hình 3-4 mô tả kubelet tương tác trực tiếp với CRI-O thông qua CRI.

*Hình 3-4. Tương tác giữa kubelet và CRI-O bằng API CRI.*

Khi sinh ra các vùng chứa, CRI-O khởi tạo một quy trình có tên là *conmon*. Conmon là một giám sát container. Nó là cha của quy trình vùng chứa và xử lý nhiều mối quan tâm, chẳng hạn như đưa ra cách gắn vào vùng chứa, lưu trữ các luồng STDOUT và STDERR của vùng chứa vào tệp nhật ký và xử lý việc chấm dứt vùng chứa:

**Choosing a Runtime** **|** **75**

```
systemd
  └─conmon -s -c ed779... -n k8s_nginx_nginx_default_e9115... -u8cdf0c...
      └─nginx
          └─nginx
```

Vì CRI-O được thiết kế như một thành phần cấp thấp cho Kubernetes nên dự án CRI-O không cung cấp CLI.  Như đã nói, bạn có thể sử dụng `crictl` với CRI-O như với bất kỳ thời gian chạy vùng chứa nào khác triển khai CRI:

```
$ crictl --runtime-endpoint unix:///var/run/crio/crio.sock ps --name nginx
CONTAINER   IMAGE                 CREATED         STATE     NAME    POD ID
8cdf0c...   nginx@sha256:179...   2 minutes ago   Running   nginx   eabf15237...
```

**Vùng chứa Kata** Kata Container là một thời gian chạy chuyên dụng, mã nguồn mở, sử dụng các máy ảo nhẹ thay vì các bộ chứa để chạy khối lượng công việc. Dự án có lịch sử phong phú, là kết quả của việc hợp nhất hai thời gian chạy dựa trên VM trước đó: Clear Containers from Intel và RunV from Hyper.sh.

Do sử dụng VM, Kata cung cấp sự đảm bảo cách ly mạnh hơn so với các bộ chứa Linux.  Nếu bạn có các yêu cầu bảo mật ngăn chặn khối lượng công việc chia sẻ nhân Linux hoặc các yêu cầu đảm bảo tài nguyên mà cách ly nhóm không thể đáp ứng, thì Kata Container có thể phù hợp.  Ví dụ: trường hợp sử dụng phổ biến cho bộ chứa Kata là chạy các cụm Kubernetes nhiều đối tượng thuê chạy mã không đáng tin cậy. Các nhà cung cấp đám mây như Baidu Cloud và Huawei Cloud sử dụng Kata Container trong cơ sở hạ tầng đám mây của họ.

Để sử dụng Kata Container với Kubernetes, vẫn cần có thời gian chạy container có thể cắm được để nằm giữa kubelet và thời gian chạy Kata, như trong Hình 3-5. Nguyên nhân là do Kata Containers không triển khai CRI.  Thay vào đó, nó tận dụng thời gian chạy container hiện có như containerd để xử lý tương tác với Kubernetes. Để tích hợp với containerd, dự án Kata Containers triển khai API thời gian chạy container, cụ thể là API v2 containerd-shim.

*Hình 3-5. Tương tác giữa kubelet và Kata Container thông qua containerd.*

Vì containerd là bắt buộc và có sẵn trên các nút nên có thể chạy Pod của bộ chứa Linux và Pod dựa trên VM trên cùng một nút. Kubernetes cung cấp cơ chế để định cấu hình và chạy nhiều thời gian chạy vùng chứa được gọi là Lớp thời gian chạy. Bằng cách sử dụng API RuntimeClass, bạn có thể cung cấp các thời gian chạy khác nhau trong cùng một nền tảng Kubernetes, cho phép các nhà phát triển sử dụng thời gian chạy phù hợp hơn với nhu cầu của họ. Đoạn mã sau đây là một ví dụ về RuntimeClass cho thời gian chạy Kata Containers:

```
apiVersion: node.k8s.io/v1beta1
kind: RuntimeClass
metadata:
    name: kata-containers
handler: kata
```

Để chạy Pod trong thời gian chạy `kata-containers`, nhà phát triển phải chỉ định tên lớp thời gian chạy trong thông số kỹ thuật của Pod:

```
apiVersion: v1
kind: Pod
metadata:
  name: kata-example
spec:
  containers:
  - image: nginx
    name: nginx
  runtimeClassName: kata-containers
```

Kata Container hỗ trợ các trình ảo hóa khác nhau để chạy khối lượng công việc, bao gồm QEMU, NEMU và AWS Firecracker. Ví dụ: khi sử dụng QEMU, chúng ta có thể thấy quy trình QEMU sau khi khởi chạy Pod sử dụng lớp thời gian chạy `kata-containers`:

```
$ ps -ef | grep qemu
root     38290     1  0 16:02 ?        00:00:17
   /snap/kata-containers/690/usr/bin/qemu-system-x86_64
   -name sandbox-c136a9addde4f26457901ccef9de49f02556cc8c5135b091f6d36cfc97...
   -uuid aaae32b3-9916-4d13-b385-dd8390d0daf4
   -machine pc,accel=kvm,kernel_irqchip
   -cpu host
   -m 2048M,slots=10,maxmem=65005M
   ...
```

Mặc dù Kata Container cung cấp những khả năng thú vị nhưng chúng tôi coi đó là một lĩnh vực thích hợp và chưa thấy nó được sử dụng trong lĩnh vực này. Như đã nói, nếu bạn cần đảm bảo cách ly ở cấp độ VM trong cụm Kubernetes của mình thì Kata Container đáng để xem xét. **Kubelet ảo** Virtual Kubelet là một dự án nguồn mở hoạt động giống như kubelet nhưng cung cấp API có thể cắm được ở phần phụ trợ. Mặc dù bản chất không phải là thời gian chạy vùng chứa nhưng mục đích chính của nó là tạo ra các thời gian chạy thay thế để chạy Kubernetes Pod. Do kiến trúc có thể mở rộng của Virtual Kubelet, nên các thời gian chạy thay thế này về cơ bản có thể là bất kỳ hệ thống nào có thể chạy ứng dụng, chẳng hạn như serverless framework, edge framework, v.v. Ví dụ: như minh họa trong Hình 3-6, Virtual Kubelet có thể khởi chạy Pod trên dịch vụ đám mây như Azure Container Instances hoặc AWS Fargate.

**Choosing a Runtime** **|** **77**

![Hình](/img/p100-23.jpg)

*Hình 3-6. Kubelet ảo chạy Pod trên dịch vụ đám mây, chẳng hạn như Azure* *Container Instances, AWS Fargate, v.v.*

Cộng đồng Virtual Kubelet cung cấp nhiều nhà cung cấp khác nhau mà bạn có thể tận dụng nếu phù hợp với nhu cầu của mình, bao gồm AWS Fargate, Azure Container Instances, HashiCorp Nomad và các nhà cung cấp khác.  Nếu có trường hợp sử dụng cụ thể hơn, bạn cũng có thể triển khai nhà cung cấp của riêng mình. Việc triển khai nhà cung cấp bao gồm việc viết chương trình Go bằng thư viện Virtual Kubelet để xử lý việc tích hợp với Kubernetes, bao gồm đăng ký nút, chạy Pod và xuất API mà Kubernetes mong đợi. Mặc dù Virtual Kubelet hỗ trợ các kịch bản thú vị nhưng chúng tôi vẫn chưa gặp phải trường hợp sử dụng nào cần đến nó tại hiện trường. Như đã nói, sẽ rất hữu ích khi biết rằng nó tồn tại và bạn nên giữ nó trong hộp công cụ Kubernetes của mình.

## Tóm tắt

Thời gian chạy container là thành phần nền tảng của nền tảng dựa trên Kubernetes. Rốt cuộc, không thể chạy khối lượng công việc được chứa trong bộ chứa mà không có thời gian chạy bộ chứa. Như chúng ta đã tìm hiểu trong chương này, Kubernetes sử dụng Giao diện thời gian chạy vùng chứa (CRI) để tương tác với thời gian chạy của vùng chứa. Một trong những lợi ích chính của CRI là tính chất có thể cắm được của nó, cho phép bạn sử dụng thời gian chạy vùng chứa phù hợp nhất với nhu cầu của mình. Để cung cấp cho bạn ý tưởng về các thời gian chạy vùng chứa khác nhau có sẵn trong hệ sinh thái, chúng tôi đã thảo luận về những thời gian chạy vùng chứa mà chúng ta thường thấy trong trường, chẳng hạn như Docker, containerd, v.v. Tìm hiểu về các tùy chọn khác nhau và khám phá thêm khả năng của chúng sẽ giúp bạn chọn thời gian chạy vùng chứa đáp ứng các yêu cầu của nền tảng ứng dụng của bạn.

